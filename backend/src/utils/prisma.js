// src/utils/prisma.js
// This file creates a single shared Prisma Client instance.
// We use this to talk to our PostgreSQL database in a type-safe way.
//
// NOTE (Prisma v7):
// The new "client" engine requires us to use a database adapter.
// Here we use the official Postgres adapter (@prisma/adapter-pg) plus the "pg" library.

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const { Pool } = require("pg");

// Create a PostgreSQL connection pool using the DATABASE_URL from environment variables.
// Example value (in your .env file):
// DATABASE_URL="postgresql://username:password@localhost:5432/donezi_db"
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Wrap the pool in a Prisma adapter so Prisma knows how to talk to Postgres.
const adapter = new PrismaPg(pool);

// Create one PrismaClient for the whole app.
// We pass the adapter so Prisma can send queries through the pg pool.
const prisma = new PrismaClient({
  adapter,
});

// Export the client so other files can import and use it.
module.exports = prisma;

