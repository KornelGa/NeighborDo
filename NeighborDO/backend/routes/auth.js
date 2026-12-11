import { Router } from "express";
import bcrypt from "bcryptjs";
import db from "../db.js";
import { signToken, requireAuth } from "../middleware/auth.js";

const router = Router();

const validEmail = (e) => typeof e === "string" && /^\S+@\S+\.\S+$/.test(e);
const publicUser = (u) => ({ id: u.id, email: u.email, role: u.role, name: u.name });

router.post("/register", async (req, res) => {
  const { email, password, role } = req.body ?? {};
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";

  if (name.length < 2 || name.length > 50)
    return res.status(400).json({ error: "Add meg a neved (2–50 karakter)." });
  if (!validEmail(email))
    return res.status(400).json({ error: "Érvénytelen e-mail cím." });
  if (typeof password !== "string" || password.length < 8)
    return res.status(400).json({ error: "A jelszó legalább 8 karakter legyen." });
  if (!["seeker", "helper"].includes(role))
    return res.status(400).json({ error: "Válassz szerepkört." });

  const hash = await bcrypt.hash(password, 10);
  try {
    db.prepare(
      "INSERT INTO users (email, password_hash, role, name) VALUES (?, ?, ?, ?)",
    ).run(email.toLowerCase(), hash, role, name);
    res.status(201).json({ ok: true });
  } catch (e) {
    if (String(e.code).startsWith("SQLITE_CONSTRAINT"))
      return res.status(409).json({ error: "Ezzel az e-mail címmel már van fiók." });
    console.error(e);
    res.status(500).json({ error: "Szerverhiba." });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(String(email || "").toLowerCase());
  const ok = user && (await bcrypt.compare(String(password || ""), user.password_hash));
  if (!ok) return res.status(401).json({ error: "Hibás e-mail cím vagy jelszó." });
  res.json({ user: publicUser(user), token: signToken(user) });
});

router.get("/me", requireAuth, (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(401).json({ error: "A fiók már nem létezik." });
  res.json({ user: publicUser(user) });
});

export default router;
