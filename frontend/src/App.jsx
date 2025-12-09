import React, { useState, useEffect } from "react";
import axios from "axios";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import AiRecommendations from "./components/AiRecommendations";
import "./index.css";


 const API_URL = 'http://localhost:8001/tasks';
//const API_URL = "https://fullstack-project-1-koxs.onrender.com/tasks"

 //const API_URL = 'http://localhost:8001/tasks';
//const API_URL = "https://fullstack-project-1-koxs.onrender.com/tasks";



function App() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    axios.get(API_URL).then((res) => setTasks(res.data));
  }, []);

  const addTask = async (title) => {
    const res = await axios.post(API_URL, { title, completed: false });
    setTasks((prev) => [...prev, res.data]);
  };

  const updateTask = (id, updatedTask) => {
    axios.put(`${API_URL}/${id}`, updatedTask).then((res) => {
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? res.data : task))
      );
    });
  };

  const deleteTask = (id) => {
    axios.delete(`${API_URL}/${id}`).then(() => {
      setTasks((prev) => prev.filter((task) => task.id !== id));
    });
  };

  return (
    <div className="container">
      <h2>Task Manager</h2>
      <TaskForm addTask={addTask} />
      <TaskList tasks={tasks} updateTask={updateTask} deleteTask={deleteTask} />

      <hr />

      {/* New AI features */}
      <AiRecommendations tasks={tasks} />
    </div>
  );
}

export default App;
