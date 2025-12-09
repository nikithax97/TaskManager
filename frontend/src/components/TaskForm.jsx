import React, { useState } from "react";
import axios from "axios";

// For local dev:
const AI_BASE_URL = "http://localhost:8001";
// For deployed API, you can switch to:
// const AI_BASE_URL = "https://fullstack-project-1-koxs.onrender.com";

function TaskForm({ addTask }) {
  const [title, setTitle] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title);
    setTitle("");
  };

  const handleAiTask = async () => {
    if (!title.trim()) return;

    setAiLoading(true);
    setAiError("");

    try {
      // We treat the current input as a description of what we want
      const res = await axios.post(`${AI_BASE_URL}/llm/task-generator`, {
        project_description: title,
        //num_tasks: 1,
      });

      const tasks = res.data.tasks || [];
      if (!tasks.length) {
        setAiError("AI did not return any task. Try again.");
        return;
      }

      const first = tasks[0];
      const fullTitle = first.description
        ? `${first.title} - ${first.description}`
        : first.title;

      // Use your normal addTask, so it goes to the DB
      await addTask(fullTitle);

      // Clear input
      setTitle("");
    } catch (err) {
      console.error(err);
      setAiError("Failed to generate task with AI. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
          marginBottom: "0.5rem",
        }}
      >
        <input
          type="text"
          placeholder="New task or describe what you want (for AI)..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ flex: 1, padding: "0.4rem 0.6rem" }}
        />
        <button type="submit" disabled={!title.trim()}>
          Add
        </button>
        <button
          type="button"
          onClick={handleAiTask}
          disabled={aiLoading || !title.trim()}
          style={{
            padding: "0.4rem 0.7rem",
            borderRadius: "4px",
            border: "none",
            background: "#4f46e5",
            color: "white",
            cursor: aiLoading || !title.trim() ? "not-allowed" : "pointer",
          }}
        >
          {aiLoading ? "AI..." : "AI Task"}
        </button>
      </form>
      {aiError && (
        <p style={{ color: "red", fontSize: "0.85rem", marginTop: "0.25rem" }}>
          {aiError}
        </p>
      )}
    </div>
  );
}

export default TaskForm;
