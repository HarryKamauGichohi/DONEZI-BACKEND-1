// prisma/seed.js
// Script to create initial admin account
// Run with: node prisma/seed.js

import prisma from "../src/utils/prisma.js";
import bcrypt from "bcryptjs";

async function main() {
  // Admin credentials
  const adminEmail = "eazzycreativetoys@gmail.com";
  const adminPassword = "balance";

  // Delete existing admin if exists (to recreate with correct hash)
  const existingAdmin = await prisma.admin.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    await prisma.admin.delete({
      where: { email: adminEmail },
    });
    console.log("Deleted existing admin to recreate with correct password hash");
  }

  // Hash the password
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  // Create the admin
  const admin = await prisma.admin.create({
    data: {
      email: adminEmail,
      passwordHash: passwordHash,
      isMasterAdmin: true,
    },
  });

  console.log("Admin created successfully!");
  console.log("Email:", admin.email);
  console.log("ID:", admin.id);
}

main()
  .catch((e) => {
    console.error("Error creating admin:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
