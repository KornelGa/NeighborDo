import express from "express";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.json());

const db = new Database(path.join(__dirname, "neighbordo.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('seeker','helper')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

const validEmail = (e) => typeof e === "string" && /^\S+@\S+\.\S+$/.test(e);

app.post("/api/register", async (req, res) => {
  const { email, password, role } = req.body;
  if (!validEmail(email))
    return res.status(400).json({ error: "Érvénytelen e-mail cím." });
  if (typeof password !== "string" || password.length < 8)
    return res
      .status(400)
      .json({ error: "A jelszó legalább 8 karakter legyen." });
  if (!["seeker", "helper"].includes(role))
    return res.status(400).json({ error: "Válassz szerepkört." });

  const hash = await bcrypt.hash(password, 10);
  try {
    db.prepare(
      "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)",
    ).run(email.toLowerCase(), hash, role);
    res.status(201).json({ ok: true });
  } catch (e) {
    if (String(e.code).startsWith("SQLITE_CONSTRAINT"))
      return res
        .status(409)
        .json({ error: "Ezzel az e-mail címmel már van fiók." });
    res.status(500).json({ error: "Szerverhiba." });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(String(email || "").toLowerCase());
  const ok =
    user && (await bcrypt.compare(String(password || ""), user.password_hash));
  if (!ok)
    return res.status(401).json({ error: "Hibás e-mail cím vagy jelszó." });
  res.json({ user: { id: user.id, email: user.email, role: user.role } });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API: http://localhost:${PORT}`));
