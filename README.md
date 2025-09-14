Drizzle + React Router Fullstack Demo (TypeScript + pnpm)

What’s inside
- API: Express + Drizzle ORM + SQLite (better-sqlite3)
- UI: Vite + React + React Router
- Migrations: drizzle-kit style SQL files, auto-run on server start

Quick start
1. Install deps: pnpm install
2. Dev mode (runs API + Web): pnpm dev
   - API on http://localhost:3000
   - Web on http://localhost:5173

Notable scripts
- API (apps/server)
  - dev: tsx src/index.ts (auto-migrates, seeds on first run)
  - migrate: tsx src/db/migrate.ts
- Web (apps/web)
  - dev: vite

Drizzle bits demonstrated
- Typed schema and relations
- CRUD with query helpers and conditions
- Migrations auto-applied on startup
- Simple join/aggregate example (users with todo counts)

Migrations and drizzle-kit
- Edit schema in `apps/server/src/db/schema.ts` (e.g., `todos.priority`)
- Generate migrations: `pnpm --filter server db:generate`
- Apply migrations on start: handled by the server via `runMigrations()`
- Migration files live in `apps/server/drizzle` with meta journal in `apps/server/drizzle/meta/_journal.json`

API E2E tests
- Run: `pnpm --filter server test`
- Uses Vitest + Supertest against an in-memory SQLite DB

Join endpoint example
- `GET /api/todos/full` returns todos with `userName` and `userEmail`
- Supports same filters as `/api/todos`

Containerization
- Dev: `apps/server/Dockerfile.dev` runs `pnpm dev`
- Prod: `apps/server/Dockerfile` builds and runs with PM2 (`ecosystem.config.cjs`)
