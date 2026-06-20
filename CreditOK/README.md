# nestjs-auth monorepo

A pnpm + Nx monorepo: a stateless-JWT **NestJS auth service** with a **Next.js** web client and an **Expo** mobile client, sharing one typed auth contract.

## Layout

| Project | Path | Notes |
| --- | --- | --- |
| `@nestjs-auth/api` | `apps/api` | NestJS auth service. Prisma 7 + PostgreSQL, Redis, Zod v4. |
| `@nestjs-auth/web` | `apps/web` | Next.js (App Router). **Cookie-based** auth + CSRF. Port 3001. |
| `@nestjs-auth/mobile` | `apps/mobile` | Expo (expo-router). **Bearer-token** auth via `expo-secure-store`. |
| `@nestjs-auth/shared-types` | `libs/shared-types` | Zod schemas + types — the single source of truth for the auth contract. |

The API selects the auth mode from the `x-client-type` header (`web` → httpOnly cookies + CSRF token; `mobile` → tokens in the response body). Both clients hit the same endpoints.

## Setup

```bash
pnpm install
```

## Backend (Docker)

Runs the **API + PostgreSQL + Redis**:

```bash
pnpm dev          # docker compose up --build (API on :3000)
pnpm dev:logs     # follow API logs
pnpm dev:down     # stop the stack (data is preserved)
```

On start the API container regenerates the Prisma client, applies the schema with
`prisma db push` (**without `--accept-data-loss`**, so destructive changes are
refused), then runs in watch mode with `apps/api/src` mounted for hot reload.
The Postgres data lives in a named volume and is **never wiped** on `up`/`down`.
There is intentionally no `down -v` script.

Config comes from `apps/api/.env`, with `DATABASE_URL` / `REDIS_HOST` overridden
in `docker-compose.yml` to point at the compose services.

## Web client

```bash
pnpm web          # Next.js dev server on http://localhost:3001
```

Set `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:3000`). See `apps/web/.env.example`.

## Mobile client

```bash
pnpm mobile       # Expo dev server
```

Set `EXPO_PUBLIC_API_URL` to an API URL reachable from the device/emulator (use
your machine's LAN IP for a physical device). See `apps/mobile/.env.example`.

## Prisma 7

The API uses Prisma 7's new `prisma-client` generator. The client is generated
into `apps/api/src/generated/prisma` (gitignored) and connects at runtime through
the `@prisma/adapter-pg` driver adapter. The connection URL is configured in
`apps/api/prisma.config.ts` (CLI) and read from `DATABASE_URL` (runtime), **not**
in `schema.prisma`.

```bash
pnpm --filter @nestjs-auth/api prisma:generate   # regenerate the client
pnpm --filter @nestjs-auth/api prisma:push       # apply schema (non-destructive)
```

## Build & lint

```bash
pnpm build        # nx run-many -t build  (shared-types builds before api)
pnpm lint         # nx run-many -t lint
```

## Roles & permissions (RBAC)

Authorization is permission-based. Permissions are a developer-defined catalog;
roles are dynamic records (stored in PostgreSQL) that bundle permissions and can
be managed at runtime via the API.

- **Add a permission:** add one line to `apps/api/src/common/authorization/permissions.ts`
  (convention `action:resource`, e.g. `write:blog`).
- **Built-in roles** (`user`, `admin`, `super_admin`, `owner`) are defined in
  `apps/api/src/common/authorization/default-roles.ts` and seeded on boot.
- **Protect a route** with the decorator (guards are global, no `@UseGuards` needed):

```ts
@Permissions(Permission.WriteBlog)   // requires the write:blog permission
@Post('blog')
createPost() { ... }

@Roles(Role.Admin)                   // coarse role check (admin/super_admin/owner)
@Get('dashboard')
dashboard() { ... }
```

A user's effective permissions are the union of their roles' permissions,
resolved fresh on every request — so changing a role takes effect immediately.

**Roles API** (all require the `manage:roles` permission):

| Method & path                       | Description                       |
| ----------------------------------- | --------------------------------- |
| `GET /roles`                        | List roles                        |
| `GET /roles/permissions`            | List the permission catalog       |
| `GET /roles/:name`                  | Get a role                        |
| `POST /roles`                       | Create a role (name, permissions) |
| `PATCH /roles/:name`                | Update description/permissions    |
| `DELETE /roles/:name`               | Delete a custom role              |
| `POST /roles/:name/assign/:userId`  | Assign role to a user             |
| `DELETE /roles/:name/assign/:userId`| Remove role from a user           |

## Tests (API)

```bash
pnpm --filter @nestjs-auth/api test
pnpm --filter @nestjs-auth/api test:e2e
```
