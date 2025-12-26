// src/main.jsx
// This is the entry point for the React app.
// It:
// - finds the <div id="root"> in index.html
// - renders our main <App /> component into it.

import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";

// Create a React "root" and render the App component there.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


