// src/components/ViewBidsPage.jsx
// CLIENT SIDE PAGE: "View Bids"
// This page lets a client:
// - enter a Task ID
// - see all bids for that task
// - select a bid, which calls POST /tasks/:taskId/assign

import React, { useState } from "react";

export function ViewBidsPage({ apiBaseUrl }) {
  const [taskIdInput, setTaskIdInput] = useState("");
  const [bids, setBids] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");

  // Load all bids for the given task.
  const handleLoadBids = async () => {
    const id = Number(taskIdInput);
    if (!id || id <= 0) {
      setStatusMessage("Please enter a valid numeric Task ID.");
      setBids([]);
      return;
    }

    setStatusMessage("Loading bids...");
    setBids([]);

    try {
      const response = await fetch(`${apiBaseUrl}/tasks/${id}/bids`);

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        setStatusMessage(
          body?.message || "Failed to load bids. Please check the Task ID."
        );
        return;
      }

      const data = await response.json();
      setBids(data.bids || []);
      setStatusMessage(
        data.bids && data.bids.length > 0
          ? "Bids loaded."
          : "No bids yet for this task."
      );
    } catch (error) {
      console.error("Error loading bids:", error);
      setStatusMessage("Unexpected error while loading bids.");
    }
  };

  // Assign the task to a specific bid.
  const handleSelectBid = async (bidId) => {
    const taskId = Number(taskIdInput);
    if (!taskId || taskId <= 0) return;

    setStatusMessage("Assigning task...");

    try {
      const response = await fetch(
        `${apiBaseUrl}/tasks/${taskId}/assign`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bidId }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatusMessage(
          data?.message ||
            "Failed to assign task. It might already be assigned."
        );
        return;
      }

      setStatusMessage(
        `Task assigned successfully to taskerId=${data.selectedBid?.taskerId} at price=${data.selectedBid?.price}.`
      );
    } catch (error) {
      console.error("Error assigning task:", error);
      setStatusMessage("Unexpected error while assigning the task.");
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
      <h2>View Bids (Client)</h2>
      <p style={{ color: "#4b5563", marginBottom: 16 }}>
        Enter a Task ID to see all bids. This calls the real backend{" "}
        <code>GET /tasks/:taskId/bids</code> and{" "}
        <code>POST /tasks/:taskId/assign</code>.
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <input
          type="number"
          min="1"
          value={taskIdInput}
          onChange={(e) => setTaskIdInput(e.target.value)}
          placeholder="Task ID"
          style={{ padding: 8, flex: "0 0 160px" }}
        />
        <button
          onClick={handleLoadBids}
          style={{
            padding: "8px 16px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Load Bids
        </button>
      </div>

      {statusMessage && (
        <p style={{ marginBottom: 16, color: "#111827" }}>
          {statusMessage}
        </p>
      )}

      {bids.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {bids.map((bid) => (
            <li
              key={bid.id}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: 6,
                padding: 12,
                marginBottom: 8,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>
                  {bid.tasker.fullName}
                </div>
                <div style={{ fontSize: 14, color: "#4b5563" }}>
                  {bid.tasker.valueSummary || "No summary provided"}
                </div>
                <div style={{ fontSize: 14, color: "#4b5563" }}>
                  Rating: (coming soon)
                </div>
                {bid.tasker.profilePhotoUrl && (
                  <div style={{ marginTop: 4 }}>
                    <img
                      src={`${apiBaseUrl}/${bid.tasker.profilePhotoUrl}`}
                      alt="Tasker profile"
                      style={{ width: 48, height: 48, borderRadius: "50%" }}
                    />
                  </div>
                )}
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  ₦{bid.price}
                </div>
                <button
                  onClick={() => handleSelectBid(bid.id)}
                  style={{
                    padding: "6px 12px",
                    backgroundColor: "#16a34a",
                    color: "white",
                    border: "none",
                    borderRadius: 4,
                    cursor: "pointer",
                  }}
                >
                  Select Bid
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


