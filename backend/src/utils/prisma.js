// src/utils/prisma.js
// Shared Prisma Client instance (ESM-compatible)

import "dotenv/config";


import pkg from "@prisma/client";
const { PrismaClient } = pkg;
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

// Create PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Wrap pool with Prisma adapter
const adapter = new PrismaPg(pool);

// Create Prisma client
const prisma = new PrismaClient({
  adapter,
});

// Export as default for ESM imports
export default prisma;
