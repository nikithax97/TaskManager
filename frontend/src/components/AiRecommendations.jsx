import React, { useState } from "react";
import axios from "axios";

const API_BASE_URL = 'http://localhost:8001';

const AiRecommendations = ({ tasks }) => {
  const [loading, setLoading] = useState(false);
  const [markdown, setMarkdown] = useState("");
  const [error, setError] = useState("");

  const handleGetRecommendations = async () => {
    setLoading(true);
    setError("");
    setMarkdown("");

    try {
      const payload = {
        tasks: tasks.map((t) => ({
          title: t.title,
          completed: t.completed,
        })),
      };

      const res = await axios.post(
        `${API_BASE_URL}/llm/recommendations`,
        payload
      );

      setMarkdown(res.data.markdown);
    } catch (err) {
      console.error(err);
      setError("Failed to get AI recommendations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const hasTasks = tasks && tasks.length > 0;

  return (
    <div style={{ maxWidth: 700, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h2>✨ AI Recommendations</h2>
      <p style={{ marginBottom: "0.75rem" }}>
        AI will look at your current tasks and suggest which ones are High / Medium / Low
        priority and what to focus on first.
      </p>

      {!hasTasks && (
        <p style={{ fontStyle: "italic" }}>
          Add some tasks first, then ask AI for recommendations.
        </p>
      )}

      <button
        onClick={handleGetRecommendations}
        disabled={loading || !hasTasks}
        style={{ padding: "0.5rem 1rem", marginTop: "0.5rem" }}
      >
        {loading ? "Thinking..." : "Get AI recommendations"}
      </button>

      {error && <p style={{ color: "red", marginTop: "0.5rem" }}>{error}</p>}

      {markdown && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "0.75rem",
            borderRadius: "4px",
            border: "1px solid #ddd",
            background: "#f9f9f9",
            whiteSpace: "pre-wrap",
          }}
        >
          <h3>AI Suggestions (by priority)</h3>
          {/* For now we just show markdown text; you can later add a markdown renderer */}
          <pre style={{ whiteSpace: "pre-wrap" }}>{markdown}</pre>
        </div>
      )}
    </div>
  );
};

export default AiRecommendations;
