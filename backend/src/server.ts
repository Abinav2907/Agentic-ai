import dotenv from "dotenv";

dotenv.config();

console.log(
  "GROQ_API_KEY:",
  process.env.GROQ_API_KEY ? "Loaded ✅" : "Missing ❌"
);

import express from "express";
import cors from "cors";

import healthRouter from "./routes/health.js";
import executeRouter from "./routes/execute.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// Routes
app.use("/api/health", healthRouter);
app.use("/api/execute", executeRouter);

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
