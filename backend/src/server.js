// src/server.js
// This file is responsible for actually starting the HTTP server.
// It imports the Express app from app.js and listens on a given port.

const app = require("./app"); // our configured Express application

// Read the port number from environment variables, with a fallback default.
const PORT = process.env.PORT || 4000;

// Start the server and log a simple message to the console.
app.listen(PORT, () => {
  console.log(`Donezi backend listening on port ${PORT}`);
});


