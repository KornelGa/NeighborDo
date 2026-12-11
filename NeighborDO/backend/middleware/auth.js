import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;
if (!secret && process.env.NODE_ENV === "production")
  throw new Error("Éles környezetben kötelező a JWT_SECRET beállítása.");
if (!secret)
  console.warn(
    "Figyelem: nincs JWT_SECRET, fejlesztői titkos kulcsot használok. Élesben állítsd be!",
  );
const JWT_SECRET = secret || "dev-only-secret-change-me";

export const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "7d",
  });

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Jelentkezz be." });
  try {
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    next();
  } catch {
    res.status(401).json({ error: "A munkamenet lejárt, jelentkezz be újra." });
  }
}

export const requireRole = (role) => (req, res, next) =>
  req.user?.role === role
    ? next()
    : res.status(403).json({ error: "Ehhez nincs jogosultságod." });
