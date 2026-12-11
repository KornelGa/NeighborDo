import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const db = new Database(path.join(__dirname, "neighbordo.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('seeker','helper')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

// Migráció: a meglévő users táblához hozzáadjuk a nevet
const userCols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
if (!userCols.includes("name")) db.exec("ALTER TABLE users ADD COLUMN name TEXT");

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price > 0),
    duration TEXT,
    date TEXT,
    time TEXT,
    status TEXT NOT NULL DEFAULT 'open'
      CHECK (status IN ('open','assigned','done','cancelled')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_tasks_status_category ON tasks(status, category);
  CREATE INDEX IF NOT EXISTS idx_tasks_owner ON tasks(owner_id);
`);

export default db;
