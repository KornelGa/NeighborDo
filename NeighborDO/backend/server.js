import express from "express";
import "./db.js";
import { seedDemoTasks } from "./seed.js";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));

app.use("/api", authRoutes);
app.use("/api", taskRoutes);

// ismeretlen /api útvonal
app.use("/api", (req, res) => res.status(404).json({ error: "Ismeretlen végpont." }));

// központi hibakezelő (hibás JSON, váratlan hibák)
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed")
    return res.status(400).json({ error: "Hibás JSON a kérésben." });
  console.error(err);
  res.status(500).json({ error: "Szerverhiba." });
});

seedDemoTasks();

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
