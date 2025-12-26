// src/utils/jwt.js
// This helper file keeps all JWT (JSON Web Token) logic in one place.
// We use JWTs to securely identify which tasker or admin is making a request.

const jwt = require("jsonwebtoken");

// Read the secret key used to sign tokens from environment variables.
// IMPORTANT: In production, this should be a long, random string that you NEVER share publicly.
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

// How long tokens should stay valid.
// You can adjust this later if needed (e.g. "1h", "7d").
const DEFAULT_EXPIRY = "7d";

/**
 * Generate a signed JWT token.
 * @param {object} payload - Small object describing the user (e.g. { taskerId: 1 }).
 * @returns {string} A signed JWT token string.
 */
function generateToken(payload) {
  // We include the payload and sign it with our secret key.
  return jwt.sign(payload, JWT_SECRET, { expiresIn: DEFAULT_EXPIRY });
}

/**
 * Verify a JWT token string and return its decoded payload.
 * Throws an error if the token is invalid or expired.
 * @param {string} token - The raw token string (without the "Bearer " prefix).
 * @returns {object} The decoded payload that we originally stored.
 */
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = {
  generateToken,
  verifyToken,
};


