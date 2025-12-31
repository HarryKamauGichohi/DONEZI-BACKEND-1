import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();

// ✅ CORS FIRST - Allow both Next.js frontend (3000) and Vite frontend (5173)
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    credentials: true,
  })
);

// ❌ REMOVE app.options("*", cors()) → NOT NEEDED

app.use(express.json());

// Static uploads - serve from src/uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
import authRoutes from "./routes/authRoutes.js";
import taskerRoutes from "./routes/taskerRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";

app.use("/auth", authRoutes);
app.use("/taskers", taskerRoutes);
app.use("/admin", adminRoutes);
app.use("/tasks", taskRoutes);
app.use("/reviews", reviewRoutes);
app.use("/clients", clientRoutes);
app.use("/chat", chatRoutes);
app.use("/feedback", feedbackRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Donezi backend is running" });
});

export default app;
