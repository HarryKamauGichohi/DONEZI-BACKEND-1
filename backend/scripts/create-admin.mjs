#!/usr/bin/env node
import bcrypt from "bcryptjs";
import prisma from "../src/utils/prisma.js";

async function main() {
  const [,, email, password] = process.argv;

  if (!email || !password) {
    console.error("Usage: node scripts/create-admin.mjs <email> <password>");
    process.exit(1);
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const admin = await prisma.admin.create({
      data: { email, passwordHash },
    });

    console.log("Admin created:", { id: admin.id, email: admin.email, createdAt: admin.createdAt });
  } catch (err) {
    console.error("Failed to create admin:", err.message || err);
    process.exit(2);
  } finally {
    await prisma.$disconnect();
  }
}

main();
