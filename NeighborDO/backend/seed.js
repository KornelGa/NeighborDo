import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import db from "./db.js";

// Minta feladatok (a korábbi fix lista a Home.jsx-ből). Csak akkor kerülnek be,
// ha a tasks tábla teljesen üres. A "kiemelt" feladatok vannak a végén,
// így ők a legfrissebbek.
const DEMO = [
  ["Korrepetálás", "1,5 óra", "Matematika korrepetálás egy általános iskolásnak", "Heti rendszerességgel, online vagy személyesen, az alapok megerősítésére fókuszálva.", "Pasarét", 5000],
  ["Egyéb", "2 óra", "Csomagok átvétele és elpakolása", "Hétköznap délután, a postaládában érkező csomagok átvétele és a lakásba történő elhelyezése.", "Újlipótváros", 2800],
  ["Fűnyírás", "3 óra", "Kerti munkák a családi ház udvarán", "Fűnyírás, gyomlálás és kerti hulladék elszállítása egy kisebb udvaron.", "Rákospalota", 4200],
  ["Kutyasétáltatás", "30 perc", "Reggeli kutyasétáltatás a Margit-szigeten", "A munkakezdés előtt egy rövidebb sétára van szükség egy kis termetű kutyának.", "Margit-sziget", 2000],
  ["Bevásárlás", "1,5 óra", "Havi bevásárlás egy idős hölgynek", "A heti listáról történő vásárlás, majd a lakásba történő elpakolás.", "Óbuda", 3500],
  ["Egyéb", "3 óra", "Lakás takarítása és rendrakás", "Általános takarítás, porolás, főzés utáni rendrakás és konyhai munkák.", "Józsefváros", 5500],
  // kiemeltek
  ["Bevásárlás", "1 óra", "Heti bevásárlás a XIII. kerületben", "A listán szereplő élelmiszerek és háztartási termékek beszerzése, majd a lakásba történő elpakolás.", "XIII. kerület", 3000],
  ["Kutyasétáltatás", "45 perc", "Esti kutyasétáltatás a Városliget környékén", "Egy idős hölgy kutyáját kell sétáltatni, a lakás előtt lesz az átvétel.", "Városliget", 2500],
  ["Fűnyírás", "2 óra", "Kert rendbetétele Zuglóban", "Fűnyírás, sövényvágás és a kerti hulladék elpakolása egy családi ház udvarán.", "Zugló", 4500],
];

export function seedDemoTasks() {
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM tasks").get();
  if (n > 0) return;

  // Egy bejelentkezésre alkalmatlan "minta" felhasználó (véletlen jelszóval)
  const hash = bcrypt.hashSync(crypto.randomBytes(24).toString("hex"), 10);
  const demoEmail = "minta@neighbordo.invalid";
  let demo = db.prepare("SELECT id FROM users WHERE email = ?").get(demoEmail);
  if (!demo) {
    const info = db
      .prepare("INSERT INTO users (email, password_hash, role, name) VALUES (?, ?, 'seeker', ?)")
      .run(demoEmail, hash, "Minta szomszéd");
    demo = { id: info.lastInsertRowid };
  }

  const insert = db.prepare(
    `INSERT INTO tasks (owner_id, category, duration, title, description, location, price)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  db.transaction(() => {
    for (const [category, duration, title, description, location, price] of DEMO)
      insert.run(demo.id, category, duration, title, description, location, price);
  })();
  console.log("Minta feladatok betöltve.");
}
