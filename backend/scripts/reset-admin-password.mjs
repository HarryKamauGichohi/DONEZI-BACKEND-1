#!/usr/bin/env node
import bcrypt from "bcryptjs";
import prisma from "../src/utils/prisma.js";

async function main() {
  const [,, email, newPassword] = process.argv;

  if (!email || !newPassword) {
    console.error("Usage: node scripts/reset-admin-password.mjs <email> <newPassword>");
    process.exit(1);
  }

  try {
    const admin = await prisma.admin.findUnique({ where: { email } });

    if (!admin) {
      console.error(`No admin found for email=${email}`);
      process.exit(2);
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    const updated = await prisma.admin.update({
      where: { email },
      data: { passwordHash },
    });

    console.log("Password updated for:", { id: updated.id, email: updated.email });
  } catch (err) {
    console.error("Failed to reset password:", err.message || err);
    process.exit(3);
  } finally {
    await prisma.$disconnect();
  }
}

main();
