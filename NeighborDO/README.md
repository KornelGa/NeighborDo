# NeighborDO

```
NeighborDO/
├── frontend/   React + Vite + Tailwind  (http://localhost:5173)
└── backend/    Express + SQLite API     (http://localhost:3001)
    ├── db.js, seed.js, server.js
    ├── middleware/auth.js   (JWT, szerepkör-ellenőrzés)
    └── routes/auth.js, routes/tasks.js
```

## Telepítés (egyszer)

```
npm run install:all
```

## Futtatás (két külön terminál)

```
npm run dev:backend
npm run dev:frontend
```

## API

| Végpont | Ki használhatja | Mit csinál |
|---|---|---|
| `POST /api/register` | bárki | regisztráció (név, e-mail, jelszó, szerepkör) |
| `POST /api/login` | bárki | belépés, `user` + `token` |
| `GET /api/me` | bejelentkezett | saját adatok |
| `GET /api/tasks` | bárki | nyitott feladatok, szűrők: `category`, `location`, `minPrice`, `limit` |
| `GET /api/tasks/:id` | bárki | egy feladat |
| `POST /api/tasks` | seeker | új feladat |
| `PATCH /api/tasks/:id` | a feladat gazdája | szerkesztés, állapotváltás |
| `DELETE /api/tasks/:id` | a feladat gazdája | törlés |
| `GET /api/my/tasks` | seeker | saját feladatok minden állapotban |

A védett végpontok `Authorization: Bearer <token>` fejlécet várnak.

## Környezeti változók (backend)

- `JWT_SECRET` – a tokenek aláírásához. Fejlesztéshez nem kötelező, élesben igen.
- `PORT` – alapértelmezetten 3001.
