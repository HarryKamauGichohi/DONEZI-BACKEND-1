// src/components/PostTaskPage.jsx
// CLIENT SIDE PAGE: "Post Task"
// This form lets a client (no login) create a new task by calling POST /tasks.

import React, { useState } from "react";

export function PostTaskPage({ apiBaseUrl }) {
  // Simple state for the input fields.
  const [category, setCategory] = useState("");
  const [originLocation, setOriginLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [urgency, setUrgency] = useState("MEDIUM");
  const [description, setDescription] = useState("");

  // State for showing feedback messages.
  const [statusMessage, setStatusMessage] = useState("");
  const [createdTaskId, setCreatedTaskId] = useState(null);

  // Handle the form submission: call POST /tasks with the form data.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage("Posting task...");
    setCreatedTaskId(null);

    try {
      const response = await fetch(`${apiBaseUrl}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category,
          originLocation,
          destination: destination || null,
          urgency,
          description,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        setStatusMessage(
          body?.message || "Failed to create task. Please try again."
        );
        return;
      }

      const data = await response.json();
      setStatusMessage("Task created successfully.");
      setCreatedTaskId(data.task?.id ?? null);
      // Clear the form slightly to show success.
      setDescription("");
    } catch (error) {
      console.error("Error posting task:", error);
      setStatusMessage("Unexpected error while creating task.");
    }
  };

  return (
    <div
      style={{
        backgroundColor: "white",
        padding: 24,
        borderRadius: 8,
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <h2>Post a Task (Client)</h2>
      <p style={{ color: "#4b5563", marginBottom: 16 }}>
        This form calls the real backend <code>POST /tasks</code> endpoint. No
        account is required.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <label>
          <div>Category</div>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Delivery, Cleaning"
            required
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Origin location</div>
          <input
            type="text"
            value={originLocation}
            onChange={(e) => setOriginLocation(e.target.value)}
            placeholder="e.g. Lagos Island"
            required
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Destination (optional)</div>
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. Lekki"
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Urgency</div>
          <select
            value={urgency}
            onChange={(e) => setUrgency(e.target.value)}
            style={{ width: "100%", padding: 8 }}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>

        <label>
          <div>Description</div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain what you need done..."
            required
            rows={4}
            style={{ width: "100%", padding: 8, resize: "vertical" }}
          />
        </label>

        <button
          type="submit"
          style={{
            marginTop: 8,
            padding: "8px 16px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Submit Task
        </button>
      </form>

      {statusMessage && (
        <p style={{ marginTop: 12, color: "#111827" }}>{statusMessage}</p>
      )}

      {createdTaskId && (
        <p style={{ marginTop: 4, color: "#047857" }}>
          Task ID: <strong>{createdTaskId}</strong>. You can use this on the
          "View Bids" page.
        </p>
      )}
    </div>
  );
}


