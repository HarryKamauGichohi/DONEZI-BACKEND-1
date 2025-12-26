// src/services/taskerAuthService.js
// This "service" file contains the core business logic for Tasker authentication.
// Controllers call these functions; they don't deal directly with HTTP details.

const bcrypt = require("bcryptjs"); // library used to securely hash and compare passwords
const prisma = require("../utils/prisma"); // our shared Prisma client
const { generateToken } = require("../utils/jwt"); // helper to create JWT tokens

// Number of "salt rounds" used by bcrypt.
// Higher = more secure but also slower. 10 is a common safe default.
const BCRYPT_SALT_ROUNDS = 10;

/**
 * Create (sign up) a new tasker.
 * - Validates email uniqueness.
 * - Hashes the password before saving.
 * - Defaults status to PENDING (handled by the database).
 */
async function signupTasker({
  fullName,
  email,
  phoneNumber,
  password,
  valueSummary,
}) {
  // 1. Check if a tasker with this email already exists.
  const existingTasker = await prisma.tasker.findUnique({
    where: { email },
  });

  if (existingTasker) {
    // We don't allow two taskers with the same email.
    const error = new Error("A tasker with this email already exists.");
    error.code = "EMAIL_IN_USE";
    throw error;
  }

  // 2. Hash the password before storing it in the database.
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  // 3. Create the new Tasker record in the database.
  // We let Prisma / the database apply the default status = PENDING.
  const tasker = await prisma.tasker.create({
    data: {
      fullName,
      email,
      phoneNumber,
      passwordHash,
      valueSummary,
      serviceCategories: [], // start empty in phase 1
      areasCovered: [], // start empty in phase 1
      // status will default to PENDING as defined in the Prisma schema
    },
  });

  // 4. Generate a JWT token so the tasker is logged in immediately after signup.
  const token = generateToken({ taskerId: tasker.id, role: "TASKER" });

  return { tasker, token };
}

/**
 * Log in an existing tasker.
 * - Looks up tasker by email.
 * - Compares the provided password with the stored hash.
 * - Returns a JWT token and the tasker's current status.
 */
async function loginTasker({ email, password }) {
  // 1. Find the tasker by email.
  const tasker = await prisma.tasker.findUnique({
    where: { email },
  });

  if (!tasker) {
    const error = new Error("Invalid email or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  // 2. Compare the raw password with the hashed password stored in the database.
  const isPasswordValid = await bcrypt.compare(password, tasker.passwordHash);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  // 3. Generate a token tied to this tasker ID.
  const token = generateToken({ taskerId: tasker.id, role: "TASKER" });

  return { tasker, token };
}

/**
 * Fetch a single tasker by ID (used for /taskers/me).
 */
async function getTaskerById(taskerId) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  return prisma.tasker.findUnique({
    where: { id },
  });
}

/**
 * Update the current tasker's uploaded media file paths.
 * This is used after Multer has stored the files on disk.
 * We only store the relative file paths in the database.
 */
async function updateTaskerMedia(taskerId, { profilePhotoUrl, idPhotoUrl, selfieUrl }) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  const dataToUpdate = {};

  if (profilePhotoUrl) {
    dataToUpdate.profilePhotoUrl = profilePhotoUrl;
  }
  if (idPhotoUrl) {
    dataToUpdate.idPhotoUrl = idPhotoUrl;
  }
  if (selfieUrl) {
    dataToUpdate.selfieUrl = selfieUrl;
  }

  if (Object.keys(dataToUpdate).length === 0) {
    // Nothing to update; just return the existing tasker.
    return getTaskerById(id);
  }

  return prisma.tasker.update({
    where: { id },
    data: dataToUpdate,
  });
}

module.exports = {
  signupTasker,
  loginTasker,
  getTaskerById,
  updateTaskerMedia,
};


