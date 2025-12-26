// src/components/TaskerDashboardPage.jsx
// TASKER SIDE PAGE: "Tasker Dashboard"
// This page shows:
// - current tasker profile and approval status (via GET /taskers/me)
// - if not approved -> a banner: "Account pending review" and NO bidding
// - if approved -> list of open tasks (with filters) and an "Apply" button that calls POST /tasks/:taskId/bids

import React, { useEffect, useState } from "react";

export function TaskerDashboardPage({ apiBaseUrl, getTaskerToken }) {
  const [tasker, setTasker] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [tasks, setTasks] = useState([]);

  // Simple filter inputs for the task feed.
  const [filterOrigin, setFilterOrigin] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterUrgency, setFilterUrgency] = useState("");

  // Load the current tasker profile when the dashboard first mounts.
  useEffect(() => {
    const token = getTaskerToken();
    if (!token) {
      setStatusMessage("Please log in as a tasker first.");
      return;
    }

    const loadMe = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/taskers/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          setStatusMessage(data?.message || "Failed to load tasker profile.");
          return;
        }

        setTasker(data.tasker);

        if (!data.tasker.canBid) {
          setStatusMessage(
            "Your account is pending admin review. You can browse tasks but cannot bid yet."
          );
        } else {
          setStatusMessage("You are approved. You can bid on open tasks.");
        }
      } catch (error) {
        console.error("Error loading /taskers/me:", error);
        setStatusMessage("Unexpected error while loading your profile.");
      }
    };

    loadMe();
  }, [apiBaseUrl, getTaskerToken]);

  // Load tasks for the feed (optionally with filters).
  const handleLoadTasks = async () => {
    const token = getTaskerToken();
    if (!token) {
      setStatusMessage("Please log in as a tasker first.");
      return;
    }

    const params = new URLSearchParams();
    if (filterOrigin) params.append("originLocation", filterOrigin);
    if (filterCategory) params.append("category", filterCategory);
    if (filterUrgency) params.append("urgency", filterUrgency);

    setStatusMessage("Loading open tasks...");

    try {
      const response = await fetch(
        `${apiBaseUrl}/tasks?${params.toString()}`
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatusMessage(data?.message || "Failed to load tasks.");
        setTasks([]);
        return;
      }

      setTasks(data.tasks || []);
      setStatusMessage(
        data.tasks && data.tasks.length > 0
          ? "Tasks loaded."
          : "No matching open tasks found."
      );
    } catch (error) {
      console.error("Error loading tasks:", error);
      setStatusMessage("Unexpected error while loading tasks.");
    }
  };

  // Apply (bid) on a specific task by calling POST /tasks/:taskId/bids.
  const handleApplyToTask = async (taskId) => {
    const token = getTaskerToken();
    if (!token) {
      setStatusMessage("Please log in as a tasker first.");
      return;
    }

    // If not approved, we block the action even before hitting the backend.
    if (!tasker || !tasker.canBid) {
      setStatusMessage(
        "Your account is still under review, so you cannot bid yet."
      );
      return;
    }

    // Ask the user for a price using a simple prompt (MVP style).
    const priceInput = window.prompt(
      "Enter your bid price for this task (numbers only):"
    );
    if (!priceInput) return;

    const price = Number(priceInput);
    if (Number.isNaN(price) || price <= 0) {
      setStatusMessage("Price must be a positive number.");
      return;
    }

    setStatusMessage("Submitting your bid...");

    try {
      const response = await fetch(
        `${apiBaseUrl}/tasks/${taskId}/bids`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ price }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatusMessage(data?.message || "Failed to place bid.");
        return;
      }

      setStatusMessage("Bid placed successfully.");
    } catch (error) {
      console.error("Error placing bid:", error);
      setStatusMessage("Unexpected error while placing bid.");
    }
  };

  const isApproved = tasker?.canBid;

  return (
    <div
      style={{
        backgroundColor: "white",
        padding: 24,
        borderRadius: 8,
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
      }}
    >
      <h2>Tasker Dashboard</h2>

      {/* Show a banner depending on approval status */}
      {tasker && !isApproved && (
        <div
          style={{
            padding: 12,
            borderRadius: 6,
            backgroundColor: "#fef3c7",
            color: "#92400e",
            marginBottom: 16,
          }}
        >
          <strong>Account pending review.</strong> You can browse tasks but
          cannot place bids yet. An admin must approve your ID and profile.
        </div>
      )}

      {tasker && isApproved && (
        <div
          style={{
            padding: 12,
            borderRadius: 6,
            backgroundColor: "#ecfdf5",
            color: "#166534",
            marginBottom: 16,
          }}
        >
          <strong>Approved.</strong> You can place bids on open tasks.
        </div>
      )}

      {/* Show basic profile info if we have it */}
      {tasker && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600 }}>{tasker.fullName}</div>
          <div style={{ fontSize: 14, color: "#4b5563" }}>
            {tasker.email} · {tasker.phoneNumber}
          </div>
          <div style={{ fontSize: 14, color: "#4b5563" }}>
            {tasker.valueSummary || "No summary yet."}
          </div>
        </div>
      )}

      {/* Task filters and list: always visible, but apply button disabled when not approved */}
      <section style={{ marginTop: 16 }}>
        <h3>Open Tasks</h3>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <input
            type="text"
            placeholder="Origin location"
            value={filterOrigin}
            onChange={(e) => setFilterOrigin(e.target.value)}
            style={{ padding: 8, flex: "1 1 160px" }}
          />
          <input
            type="text"
            placeholder="Category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            style={{ padding: 8, flex: "1 1 160px" }}
          />
          <select
            value={filterUrgency}
            onChange={(e) => setFilterUrgency(e.target.value)}
            style={{ padding: 8, flex: "0 0 140px" }}
          >
            <option value="">Any urgency</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          <button
            type="button"
            onClick={handleLoadTasks}
            style={{
              padding: "8px 16px",
              backgroundColor: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            Load Tasks
          </button>
        </div>

        {statusMessage && (
          <p style={{ marginBottom: 12, color: "#111827" }}>
            {statusMessage}
          </p>
        )}

        {tasks.length > 0 && (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {tasks.map((task) => (
              <li
                key={task.id}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 6,
                  padding: 12,
                  marginBottom: 8,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>
                    {task.category} · {task.urgency}
                  </div>
                  <div style={{ fontSize: 14, color: "#4b5563" }}>
                    From: {task.originLocation}
                    {task.destination && ` → ${task.destination}`}
                  </div>
                  <div style={{ fontSize: 14, color: "#4b5563" }}>
                    {task.description}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>
                    Task ID: {task.id}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyToTask(task.id)}
                    disabled={!isApproved}
                    style={{
                      marginTop: 8,
                      padding: "6px 12px",
                      backgroundColor: isApproved ? "#16a34a" : "#9ca3af",
                      color: "white",
                      border: "none",
                      borderRadius: 4,
                      cursor: isApproved ? "pointer" : "not-allowed",
                    }}
                  >
                    {isApproved ? "Apply" : "Account under review"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}


