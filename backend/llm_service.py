# backend/llm_service.py
import os
import json
from openai import OpenAI
from dotenv import load_dotenv

# Load .env from the backend folder
load_dotenv()


def _get_client() -> OpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is not set in backend/.env")
    return OpenAI(api_key=api_key)


def generate_tasks_from_description(project_description: str, num_tasks: int = 5) -> list[dict]:
    """
    Ask the LLM to generate a list of tasks from a project description.
    Returns a list of dicts: {title, description}.
    """
    client = _get_client()

    system_prompt = (
        "You are an assistant for a task manager app. "
        "Given a project description, you must break it into small, clear tasks. "
        "Respond ONLY as a JSON array, no markdown, no extra text."
    )

    user_prompt = f"""
Project description:
{project_description}

Generate up to {num_tasks} tasks.

Return ONLY valid JSON in this exact shape:

[
  {{
    "title": "Short task title",
    "description": "1-2 line description of what to do"
  }},
  ...
]

No backticks, no extra words, just JSON.
"""

    completion = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    )

    content = completion.choices[0].message.content

    try:
        data = json.loads(content)
    except json.JSONDecodeError:
        raise RuntimeError("LLM returned invalid JSON for task generation")

    tasks: list[dict] = []
    if isinstance(data, list):
        for item in data:
            title = str(item.get("title", "")).strip()
            desc = str(item.get("description", "")).strip()
            if title:
                tasks.append({"title": title, "description": desc})
    if not tasks:
        raise RuntimeError("LLM did not return any tasks")

    return tasks


def get_priority_recommendations(tasks: list[dict]) -> str:
    """
    Get priority-focused recommendations for the current tasks.
    `tasks` is a list of dicts with keys: title, completed.
    Returns markdown text.
    """
    client = _get_client()

    system_prompt = (
        "You are a productivity coach helping a user PRIORITIZE tasks in a task manager app.\n"
        "- Each task has a title and a completed flag.\n"
        "- Focus on which tasks should be HIGH / MEDIUM / LOW priority.\n"
        "- Decide what they should do first.\n"
        "Always respond in clear markdown with headings and bullet points."
    )

    tasks_text = "\n".join(
        [
            f"- Title: {t.get('title')} | Completed: {t.get('completed')}"
            for t in tasks
        ]
    )

    user_prompt = f"""
Here are the user's tasks:

{tasks_text}

Your MAIN JOB: help the user set the RIGHT PRIORITY for each task.

Please respond with these sections in markdown:

## 1. Priority Order (Do these first)
- Ordered list of tasks (1, 2, 3, ...) from most urgent/important to least.
- For each: Title + suggested priority (High/Medium/Low) + short reason.

## 2. Suggested Priority Changes
- If you think some tasks should be High/Medium/Low, list them with explanation.

## 3. Today Focus (Top 3 tasks)
- List 3 tasks to focus on today with a short explanation.

## 4. Short Tips
- 3–5 short tips on how to think about priority in this list.
"""

    completion = client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    )

    return completion.choices[0].message.content
