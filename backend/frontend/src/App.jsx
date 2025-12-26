// src/App.jsx
// This is the top-level React component for the Donezi MVP frontend.
// It:
// - shows a very simple navigation bar
// - lets you switch between "pages" without a routing library
// - passes down helper functions (e.g. for saving/loading the Tasker JWT).

import React, { useState } from "react";
import { PostTaskPage } from "./components/PostTaskPage";
import { ViewBidsPage } from "./components/ViewBidsPage";
import { TaskerSignupPage } from "./components/TaskerSignupPage";
import { TaskerLoginPage } from "./components/TaskerLoginPage";
import { TaskerDashboardPage } from "./components/TaskerDashboardPage";

// Base URL of the backend API. Adjust if your backend runs on a different host/port.
const API_BASE_URL = "http://localhost:3000";

export function App() {
  // Simple piece of state that controls which "page" is visible.
  const [view, setView] = useState("postTask"); // default to client "Post Task" page

  // Helper: save the Tasker JWT token where the browser can find it later.
  // NOTE: For a real production app you would be more careful (e.g. HTTP-only cookies).
  const saveTaskerToken = (token) => {
    if (token) {
      window.localStorage.setItem("donezi_tasker_token", token);
    } else {
      window.localStorage.removeItem("donezi_tasker_token");
    }
  };

  // Helper: read the Tasker JWT token from localStorage.
  const getTaskerToken = () => {
    return window.localStorage.getItem("donezi_tasker_token");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        color: "#111827",
      }}
    >
      {/* Simple navigation bar at the top */}
      <header
        style={{
          padding: "12px 16px",
          backgroundColor: "#111827",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ fontWeight: 700 }}>Donezi Marketplace (MVP)</div>
        <nav style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {/* Client-side links */}
          <button onClick={() => setView("postTask")}>Post Task (Client)</button>
          <button onClick={() => setView("viewBids")}>View Bids (Client)</button>

          {/* Tasker links */}
          <button onClick={() => setView("taskerSignup")}>Tasker Signup</button>
          <button onClick={() => setView("taskerLogin")}>Tasker Login</button>
          <button onClick={() => setView("taskerDashboard")}>
            Tasker Dashboard
          </button>
        </nav>
      </header>

      {/* Main content area */}
      <main style={{ maxWidth: 960, margin: "24px auto", padding: "0 16px" }}>
        {view === "postTask" && (
          <PostTaskPage apiBaseUrl={API_BASE_URL} />
        )}

        {view === "viewBids" && (
          <ViewBidsPage apiBaseUrl={API_BASE_URL} />
        )}

        {view === "taskerSignup" && (
          <TaskerSignupPage
            apiBaseUrl={API_BASE_URL}
            saveTaskerToken={saveTaskerToken}
          />
        )}

        {view === "taskerLogin" && (
          <TaskerLoginPage
            apiBaseUrl={API_BASE_URL}
            saveTaskerToken={saveTaskerToken}
          />
        )}

        {view === "taskerDashboard" && (
          <TaskerDashboardPage
            apiBaseUrl={API_BASE_URL}
            getTaskerToken={getTaskerToken}
          />
        )}
      </main>
    </div>
  );
}


