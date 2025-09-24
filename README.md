# Notes SaaS

A multi-tenant SaaS Notes application built with Next.js App Router, Drizzle ORM, Neon (serverless Postgres), JWT auth, and shadcn/ui.

## Multi-Tenancy Approach

- Approach: Shared schema with a `tenant_id` column on multi-tenant tables (`users`, `notes`).
- Isolation: Every query filters by `tenant_id` derived from the authenticated JWT. Cross-tenant access is prevented by always scoping queries.
- Rationale: Simpler migrations and efficient resource usage while preserving strong logical isolation; sufficient for this challenge.

Tenants seeded: `Acme (slug: acme)`, `Globex (slug: globex)`.

## Authentication & Authorization

- JWT-based login at `POST /api/auth/login`.
- Roles: Admin (`admin`) and Member (`member`).
  - Admin can invite users (future) and upgrade subscription.
  - Member can create, list, update, delete notes.
- Test accounts (password: `password`):
  - `admin@acme.test` (Admin, tenant: Acme)
  - `user@acme.test` (Member, tenant: Acme)
  - `admin@globex.test` (Admin, tenant: Globex)
  - `user@globex.test` (Member, tenant: Globex)

## Subscription Feature Gating

- Free plan: max 3 notes per tenant.
- Pro plan: unlimited notes.
- Upgrade endpoint: `POST /api/tenants/:slug/upgrade` (Admin only) — lifts limits immediately.

## API Endpoints

- `GET /api/health` → `{ status: "ok" }`
- `POST /api/auth/login` → `{ token, user }`
- `GET /api/notes` → list tenant notes
- `POST /api/notes` → create note (enforces plan limits)
- `GET /api/notes/:id` → get note
- `PUT /api/notes/:id` → update note
- `DELETE /api/notes/:id` → delete note
- `POST /api/tenants/:slug/upgrade` → upgrade to Pro (Admin only)

All routes include CORS headers; `OPTIONS` returns 204 for preflight.

## Database

- Drizzle schema in `src/db/schema.ts` with tables: `tenants`, `users`, `notes`, and enums `plan`, `role`.
- Use Neon or Postgres: set `DATABASE_URL` env.

### Seeding

Dev-only seed endpoint: `POST /api/dev/seed` to create tenants and users above.

## Frontend

- Login with test accounts, list/create/delete notes.
- Shows "Upgrade to Pro" when Free tenant reaches 3-note limit (Admins only can upgrade).

## Environment Variables

- `DATABASE_URL` — Neon/Postgres connection
- `JWT_SECRET` — secret for JWT signing
- `HASH_SALT` — password hashing salt
- `CORS_ORIGIN` — allowed origin (default `*`)

## Run

1. Install deps: `bun install`
2. Set env variables (see above)
3. Run dev server: `bun run dev`
4. Seed (dev only): `curl -X POST http://localhost:3000/api/dev/seed`
5. Open app at `http://localhost:3000`
