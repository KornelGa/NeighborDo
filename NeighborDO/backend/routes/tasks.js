import { Router } from "express";
import db from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

export const CATEGORIES = [
  "Fűnyírás",
  "Kutyasétáltatás",
  "Bevásárlás",
  "Korrepetálás",
  "Egyéb",
];
const OWNER_STATUSES = ["open", "cancelled", "done"]; // ezekre állíthatja a gazda

const SELECT = `
  SELECT t.*, u.name AS owner_name, u.created_at AS owner_since
  FROM tasks t JOIN users u ON u.id = t.owner_id
`;

const toTask = (r) => ({
  id: r.id,
  title: r.title,
  description: r.description,
  category: r.category,
  location: r.location,
  price: r.price,
  duration: r.duration,
  date: r.date,
  time: r.time,
  status: r.status,
  created_at: r.created_at,
  owner: {
    id: r.owner_id,
    name: r.owner_name || "Szomszéd",
    since: r.owner_since,
  },
});

const str = (v) => (typeof v === "string" ? v.trim() : "");

// Ellenőrzi a kapott mezőket. Csak a megadott kulcsokat vizsgálja
// (PATCH-hez), a teljes ellenőrzés a required listával megy (POST).
function validate(body, required = []) {
  const b = body ?? {};
  const out = {};
  const has = (k) => b[k] !== undefined;

  for (const k of required)
    if (!has(k) || b[k] === "" || b[k] === null)
      return { error: `Hiányzó mező: ${k}.` };

  if (has("title")) {
    const v = str(b.title);
    if (v.length < 3 || v.length > 100)
      return { error: "A cím 3–100 karakter legyen." };
    out.title = v;
  }
  if (has("description")) {
    const v = str(b.description);
    if (v.length > 1000) return { error: "A leírás legfeljebb 1000 karakter." };
    out.description = v;
  }
  if (has("category")) {
    if (!CATEGORIES.includes(b.category))
      return { error: "Érvénytelen kategória." };
    out.category = b.category;
  }
  if (has("location")) {
    const v = str(b.location);
    if (v.length < 2 || v.length > 100)
      return { error: "A helyszín 2–100 karakter legyen." };
    out.location = v;
  }
  if (has("price")) {
    const n = Number(b.price);
    if (!Number.isInteger(n) || n < 1 || n > 1_000_000)
      return {
        error: "A díjazás 1 és 1 000 000 Ft közötti egész szám legyen.",
      };
    out.price = n;
  }
  if (has("duration")) {
    const v = str(b.duration);
    if (v.length > 30) return { error: "Az időtartam legfeljebb 30 karakter." };
    out.duration = v || null;
  }
  if (has("date")) {
    const v = str(b.date);
    if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v))
      return { error: "Érvénytelen dátum." };
    out.date = v || null;
  }
  if (has("time")) {
    const v = str(b.time);
    if (v && !/^\d{2}:\d{2}$/.test(v)) return { error: "Érvénytelen időpont." };
    out.time = v || null;
  }
  if (has("status")) {
    if (!OWNER_STATUSES.includes(b.status))
      return { error: "Érvénytelen állapot." };
    out.status = b.status;
  }
  return { value: out };
}

const parseId = (req) => {
  const n = Number(req.params.id);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// Nyilvános lista: csak nyitott feladatok. Szűrők: category, location, minPrice, limit
router.get("/tasks", (req, res) => {
  const { category, location, minPrice, limit } = req.query;
  const where = ["t.status = 'open'"];
  const params = [];

  if (typeof category === "string" && category) {
    where.push("t.category = ?");
    params.push(category);
  }
  const min = Number(minPrice);
  if (typeof minPrice === "string" && minPrice && Number.isFinite(min)) {
    where.push("t.price >= ?");
    params.push(min);
  }

  let rows = db
    .prepare(`${SELECT} WHERE ${where.join(" AND ")} ORDER BY t.id DESC`)
    .all(...params);

  // A SQLite LOWER() csak az ASCII betűket kezeli (ő, ű, á... nem), ezért
  // a helyszín szűrése JavaScriptben történik.
  if (typeof location === "string" && location.trim()) {
    const q = location.trim().toLocaleLowerCase("hu");
    rows = rows.filter((r) => r.location.toLocaleLowerCase("hu").includes(q));
  }

  const max = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 100);
  res.json(rows.slice(0, max).map(toTask));
});

// A bejelentkezett seeker saját feladatai (minden állapotban)
router.get("/my/tasks", requireAuth, requireRole("seeker"), (req, res) => {
  const rows = db
    .prepare(`${SELECT} WHERE t.owner_id = ? ORDER BY t.id DESC`)
    .all(req.user.id);
  res.json(rows.map(toTask));
});

router.get("/tasks/:id", (req, res) => {
  const id = parseId(req);
  const row = id && db.prepare(`${SELECT} WHERE t.id = ?`).get(id);
  if (!row) return res.status(404).json({ error: "A feladat nem található." });
  res.json(toTask(row));
});

router.post("/tasks", requireAuth, requireRole("seeker"), (req, res) => {
  const { error, value } = validate(req.body, [
    "title",
    "category",
    "location",
    "price",
  ]);
  if (error) return res.status(400).json({ error });

  const info = db
    .prepare(
      `INSERT INTO tasks (owner_id, title, description, category, location, price, duration, date, time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      req.user.id,
      value.title,
      value.description ?? "",
      value.category,
      value.location,
      value.price,
      value.duration ?? null,
      value.date ?? null,
      value.time ?? null,
    );
  const row = db.prepare(`${SELECT} WHERE t.id = ?`).get(info.lastInsertRowid);
  res.status(201).json(toTask(row));
});

router.patch("/tasks/:id", requireAuth, (req, res) => {
  const id = parseId(req);
  const existing = id && db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  if (!existing)
    return res.status(404).json({ error: "A feladat nem található." });
  if (existing.owner_id !== req.user.id)
    return res
      .status(403)
      .json({ error: "Csak a saját feladatodat módosíthatod." });

  const { error, value } = validate(req.body);
  if (error) return res.status(400).json({ error });
  const keys = Object.keys(value);
  if (keys.length === 0)
    return res.status(400).json({ error: "Nincs módosítandó mező." });

  // a kulcsok a validate() fix listájából jönnek, nem a kérésből
  const set = keys.map((k) => `${k} = ?`).join(", ");
  db.prepare(`UPDATE tasks SET ${set} WHERE id = ?`).run(
    ...keys.map((k) => value[k]),
    id,
  );

  res.json(toTask(db.prepare(`${SELECT} WHERE t.id = ?`).get(id)));
});

router.delete("/tasks/:id", requireAuth, (req, res) => {
  const id = parseId(req);
  const existing =
    id && db.prepare("SELECT owner_id FROM tasks WHERE id = ?").get(id);
  if (!existing)
    return res.status(404).json({ error: "A feladat nem található." });
  if (existing.owner_id !== req.user.id)
    return res
      .status(403)
      .json({ error: "Csak a saját feladatodat törölheted." });
  db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  res.status(204).end();
});

export default router;
