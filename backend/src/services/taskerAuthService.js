// src/services/taskerAuthService.js
// Business logic for Tasker authentication (ES Modules)

import bcrypt from "bcryptjs";
import prisma from "../utils/prisma.js";
import { generateToken } from "../utils/jwt.js";

// Number of bcrypt salt rounds
const BCRYPT_SALT_ROUNDS = 10;

/**
 * Create (sign up) a new tasker.
 */
export async function signupTasker({
  fullName,
  email,
  phoneNumber,
  password,
  valueSummary,
}) {
  // Check if email already exists
  const existingTasker = await prisma.tasker.findUnique({
    where: { email },
  });

  if (existingTasker) {
    const error = new Error("A tasker with this email already exists.");
    error.code = "EMAIL_IN_USE";
    throw error;
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  // Create tasker
  const tasker = await prisma.tasker.create({
    data: {
      fullName,
      email,
      phoneNumber,
      passwordHash,
      valueSummary,
      serviceCategories: [],
      areasCovered: [],
    },
  });

  // Generate JWT
  const token = generateToken({ taskerId: tasker.id, role: "TASKER" });

  return { tasker, token };
}

/**
 * Log in an existing tasker.
 */
export async function loginTasker({ email, password }) {
  const tasker = await prisma.tasker.findUnique({
    where: { email },
  });

  if (!tasker) {
    const error = new Error("Invalid email or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, tasker.passwordHash);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password.");
    error.code = "INVALID_CREDENTIALS";
    throw error;
  }

  const token = generateToken({ taskerId: tasker.id, role: "TASKER" });

  return { tasker, token };
}

/**
 * Fetch a single tasker by ID.
 */
export async function getTaskerById(taskerId) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  return prisma.tasker.findUnique({
    where: { id },
  });
}

/**
 * Update tasker media (profile photo, ID photo front/back, selfie).
 */
export async function updateTaskerMedia(
  taskerId,
  { profilePhotoUrl, idPhotoUrl, idPhotoBackUrl, selfieUrl }
) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  const dataToUpdate = {};

  if (profilePhotoUrl) dataToUpdate.profilePhotoUrl = profilePhotoUrl;
  if (idPhotoUrl) dataToUpdate.idPhotoUrl = idPhotoUrl;
  if (idPhotoBackUrl) dataToUpdate.idPhotoBackUrl = idPhotoBackUrl;
  if (selfieUrl) dataToUpdate.selfieUrl = selfieUrl;

  if (Object.keys(dataToUpdate).length === 0) {
    return getTaskerById(id);
  }

  return prisma.tasker.update({
    where: { id },
    data: dataToUpdate,
  });
}

/**
 * Update tasker profile (valueSummary, isAvailable, excludedCategories, etc.)
 */
export async function updateTaskerProfile(
  taskerId,
  { valueSummary, isAvailable, excludedCategories, transportMethod, areasCovered }
) {
  const id = typeof taskerId === "string" ? parseInt(taskerId, 10) : taskerId;

  const dataToUpdate = {};

  if (valueSummary !== undefined) dataToUpdate.valueSummary = valueSummary;
  if (isAvailable !== undefined) dataToUpdate.isAvailable = isAvailable;
  if (excludedCategories !== undefined) dataToUpdate.excludedCategories = excludedCategories;
  if (transportMethod !== undefined) dataToUpdate.transportMethod = transportMethod;
  if (areasCovered !== undefined) dataToUpdate.areasCovered = areasCovered;

  if (Object.keys(dataToUpdate).length === 0) {
    return getTaskerById(id);
  }

  return prisma.tasker.update({
    where: { id },
    data: dataToUpdate,
  });
}
