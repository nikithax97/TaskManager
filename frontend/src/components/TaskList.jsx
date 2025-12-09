import React, { useState } from "react";

function TaskList({ tasks, updateTask, deleteTask }) {
  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  const handleEdit = (task) => {
    setEditId(task.id);
    setEditTitle(task.title);
  };

  const handleSave = (task) => {
    updateTask(task.id, { title: editTitle, completed: task.completed });
    setEditId(null);
    setEditTitle("");
  };

  const renderTitleAndDescription = (task) => {
    // We stored "Title - description" in title for AI tasks.
    // Split only for display:
    const parts = task.title.split(" - ");
    const mainTitle = parts[0];
    const description = parts.slice(1).join(" - ");

    return (
      <div className="task-content">
        <span className={task.completed ? "completed" : ""}>{mainTitle}</span>
        {description && (
          <div className="task-description">
            {description}
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {tasks.map((task) => (
        <div key={task.id} className="task">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() =>
              updateTask(task.id, {
                title: task.title,
                completed: !task.completed,
              })
            }
          />

          {editId === task.id ? (
            <>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                style={{ flex: 1, marginRight: "0.5rem" }}
              />
              <button onClick={() => handleSave(task)}>Save</button>
              <button onClick={() => setEditId(null)}>Cancel</button>
            </>
          ) : (
            <>
              {renderTitleAndDescription(task)}
              <div className="task-actions">
                <button onClick={() => handleEdit(task)}>Edit</button>
                <button onClick={() => deleteTask(task.id)}>Delete</button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default TaskList;
