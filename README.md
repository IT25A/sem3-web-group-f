# PlaneBook

PlaneBook is a student web project with independent Node.js modules for its API and frontend:

- `backend/`: Express 5 API written in TypeScript, backed by SQLite.
- `frontend/my-app/`: React and Vite frontend.

## Backend

Requires Node.js 22 or newer.

```sh
cd backend
npm install
npm run dev
```

The API listens on port `8080` by default. It reuses the existing SQLite database at `data/data.db`, preserving the `plane_type` and `planes` tables. Set `DATABASE_PATH` to use another database file, `PORT` to change the listening port, or `CORS_ORIGIN` to configure allowed frontend origins (comma-separated; defaults to `http://localhost:5173`).

Run backend checks with `npm test`, `npm run typecheck`, and `npm run build`.

### API

All resources are under `/api/v1`; JSON errors use `{ "error": { "code": "...", "message": "..." } }`.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/api/v1/plane-types` | List aircraft types |
| `GET` | `/api/v1/plane-types/:icaoName` | Read an aircraft type |
| `POST` | `/api/v1/plane-types` | Create `{ "icaoName": "A320", "manufacturer": "Airbus" }` |
| `PATCH` | `/api/v1/plane-types/:icaoName` | Update `{ "manufacturer": "Airbus SE" }` |
| `DELETE` | `/api/v1/plane-types/:icaoName` | Delete an unused aircraft type |
| `GET` | `/api/v1/planes` | List planes with aircraft type details |
| `GET` | `/api/v1/planes/:registration` | Read a plane |
| `POST` | `/api/v1/planes` | Create `{ "registration": "D-ABCD", "typeIcaoName": "A320" }` |
| `PATCH` | `/api/v1/planes/:registration` | Update `{ "typeIcaoName": "B738" }` |
| `DELETE` | `/api/v1/planes/:registration` | Delete a plane |

Aircraft types cannot be deleted while planes reference them. User and guestbook domain models are not persisted by the current application and are outside the implemented API.
