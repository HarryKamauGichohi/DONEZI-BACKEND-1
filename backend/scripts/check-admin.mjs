#!/usr/bin/env node
import prisma from "../src/utils/prisma.js";

async function main() {
  const [,, email] = process.argv;

  if (!email) {
    console.error("Usage: node scripts/check-admin.mjs <email>");
    process.exit(1);
  }

  try {
    const admin = await prisma.admin.findUnique({ where: { email } });

    if (!admin) {
      console.log(`No admin found for email=${email}`);
      process.exit(0);
    }

    console.log({ id: admin.id, email: admin.email, createdAt: admin.createdAt });
  } catch (err) {
    console.error("Error checking admin:", err.message || err);
    process.exit(2);
  } finally {
    await prisma.$disconnect();
  }
}

main();
