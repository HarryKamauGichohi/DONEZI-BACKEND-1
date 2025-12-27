// src/utils/jwt.js
// This helper file keeps all JWT (JSON Web Token) logic in one place.

import jwt from "jsonwebtoken";

// IMPORTANT: In production, use a strong secret from env vars
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

// Token lifetime
const DEFAULT_EXPIRY = "7d";

/**
 * Generate a signed JWT token.
 */
function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: DEFAULT_EXPIRY });
}

/**
 * Verify a JWT token and return decoded payload.
 */
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export { generateToken, verifyToken };
