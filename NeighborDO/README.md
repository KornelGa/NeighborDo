# NeighborDO

```
NeighborDO/
├── frontend/   React + Vite + Tailwind  (http://localhost:5173)
└── backend/    Express + SQLite API     (http://localhost:3001)
```

## Telepítés (egyszer)

```
npm run install:all
```

(vagy külön: `cd frontend && npm install`, `cd backend && npm install`)

## Futtatás (két külön terminál)

```
npm run dev:backend
npm run dev:frontend
```

A frontend a `/api` hívásokat a Vite proxyn keresztül a backendnek (3001-es port) küldi, lásd `frontend/vite.config.js`.
Az adatbázis (`neighbordo.db`) a `backend/` mappában jön létre.
