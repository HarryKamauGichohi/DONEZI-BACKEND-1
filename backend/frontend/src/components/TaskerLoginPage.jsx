// src/components/TaskerLoginPage.jsx
// TASKER SIDE PAGE: "Tasker Login"
// Lets an existing tasker log in and stores the JWT token for later use.

import React, { useState } from "react";

export function TaskerLoginPage({ apiBaseUrl, saveTaskerToken }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [taskerInfo, setTaskerInfo] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage("Logging you in...");
    setTaskerInfo(null);

    try {
      const response = await fetch(`${apiBaseUrl}/auth/tasker/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setStatusMessage(data?.message || "Login failed.");
        saveTaskerToken(null);
        return;
      }

      if (data.token) {
        saveTaskerToken(data.token);
      }
      setTaskerInfo(data.tasker);

      // Explain to the user what their current status means.
      if (!data.tasker.canBid) {
        setStatusMessage(
          "Login successful. Your account is still under review, so you cannot bid yet."
        );
      } else {
        setStatusMessage("Login successful. You can now bid on open tasks.");
      }
    } catch (error) {
      console.error("Unexpected login error:", error);
      setStatusMessage("Unexpected error during login.");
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
      <h2>Tasker Login</h2>
      <p style={{ color: "#4b5563", marginBottom: 16 }}>
        This calls the real <code>/auth/tasker/login</code> endpoint and saves
        the JWT token in <code>localStorage</code> for later requests.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <label>
          <div>Email</div>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
          />
        </label>

        <label>
          <div>Password</div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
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
          Log In
        </button>
      </form>

      {statusMessage && (
        <p style={{ marginTop: 12, color: "#111827" }}>{statusMessage}</p>
      )}

      {taskerInfo && (
        <p style={{ marginTop: 4, color: "#4b5563" }}>
          Status: <strong>{taskerInfo.status}</strong>, Approved:{" "}
          <strong>{String(taskerInfo.isApproved)}</strong>, Can bid:{" "}
          <strong>{String(taskerInfo.canBid)}</strong>.
        </p>
      )}
    </div>
  );
}


