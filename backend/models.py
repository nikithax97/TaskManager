from pydantic import BaseModel, ConfigDict


# ---------------- Tasks ----------------

class TaskCreate(BaseModel):
    title: str
    completed: bool = False


class TaskUpdate(BaseModel):
    title: str
    completed: bool


class TaskOut(BaseModel):
    id: int
    title: str
    completed: bool

    model_config = ConfigDict(from_attributes=True)


# ---------------- AI Task Generator ----------------

class GeneratedTask(BaseModel):
    title: str
    description: str


class TaskGeneratorRequest(BaseModel):
    project_description: str
    num_tasks: int = 5   # how many tasks to generate


class TaskGeneratorResponse(BaseModel):
    tasks: list[GeneratedTask]


# ---------------- AI Recommendations (priority-focused) ----------------

class SimpleTask(BaseModel):
    title: str
    completed: bool


class RecommendationsRequest(BaseModel):
    tasks: list[SimpleTask]


class RecommendationsResponse(BaseModel):
    markdown: str   # AI suggestions in markdown text


# ---------------- LLM Chat ----------------

class LLMChatRequest(BaseModel):
    message: str
    user_id: str | None = None


class LLMChatResponse(BaseModel):
    reply: str
