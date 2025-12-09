from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import SessionLocal, Task
from models import (
    TaskCreate,
    TaskUpdate,
    TaskOut,
    TaskGeneratorRequest,
    TaskGeneratorResponse,
    RecommendationsRequest,
    RecommendationsResponse,
)
from llm_service import generate_tasks_from_description, get_priority_recommendations

app = FastAPI()

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ---------------- Tasks CRUD ----------------

@app.post("/tasks", response_model=TaskOut)
def create_task(task: TaskCreate):
    db = next(get_db())
    db_task = Task(title=task.title, completed=task.completed)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task


@app.get("/tasks", response_model=list[TaskOut])
def get_tasks():
    db = next(get_db())
    return db.query(Task).all()


@app.put("/tasks/{task_id}", response_model=TaskOut)
def update_task(task_id: int, task: TaskUpdate):
    db = next(get_db())
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db_task.title = task.title
    db_task.completed = task.completed
    db.commit()
    db.refresh(db_task)
    return db_task


@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    db = next(get_db())
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(db_task)
    db.commit()
    return {"message": "Task deleted"}


# ---------------- AI Task Generator ----------------

@app.post("/llm/task-generator", response_model=TaskGeneratorResponse)
def llm_task_generator(payload: TaskGeneratorRequest):
    """
    Given a project description, generate a list of tasks (title + description).
    """
    try:
        tasks = generate_tasks_from_description(
            project_description=payload.project_description,
            num_tasks=payload.num_tasks,
        )
        return TaskGeneratorResponse(tasks=tasks)
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM error (task-generator): {e}")


# ---------------- AI Recommendations (priority) ----------------

@app.post("/llm/recommendations", response_model=RecommendationsResponse)
def llm_recommendations(payload: RecommendationsRequest):
    """
    Takes the current tasks (title + completed) and returns
    priority-based suggestions as markdown.
    """
    try:
        tasks_list = [
            {"title": t.title, "completed": t.completed}
            for t in payload.tasks
        ]
        markdown = get_priority_recommendations(tasks_list)
        return RecommendationsResponse(markdown=markdown)
    except RuntimeError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM error (recommendations): {e}")
