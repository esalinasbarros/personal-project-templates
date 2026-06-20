# Project Conventions

pnpm + Nx **monorepo**. Keep these in mind for every change.

## Monorepo layout

- `apps/api` — NestJS authentication service (TypeScript `nodenext`, compiles to CommonJS).
- `apps/web` — Next.js (App Router) client. Uses **cookie-based** auth.
- `apps/mobile` — Expo (expo-router) app. Uses **bearer-token** auth (tokens in `expo-secure-store`).
- `libs/shared-types` — the single source of truth for the auth contract: Zod v4 schemas + inferred types + shared HTTP constants. Published as the workspace package `@nestjs-auth/shared-types`.
- `libs/ui` — shared **shadcn/ui** component library, published as the workspace package `@creditok/ui`. Presentational components only (no app/business logic). Web imports it via `transpilePackages` (ships TS/TSX source, no build step). See "Shared UI (`@creditok/ui`)" below.

Tooling: **pnpm workspaces** (`pnpm-workspace.yaml`) + **Nx ≥ 22** (`nx.json`, per-project `project.json`). Use `pnpm` and `nx`, never `npm`.

## Architecture & non-negotiables

- **Shared types**: the auth request/response contract lives ONLY in `libs/shared-types`. The API re-wraps the shared Zod schemas with `createZodDto`; web/mobile import the same schemas for client-side validation. Never duplicate a schema/type that belongs in the contract.
- **`.js` import extension (API only)**: in `apps/api`, relative imports MUST include the `.js` extension (`import { X } from './x.js'`) — required by `nodenext` resolution. `apps/web` and `apps/mobile` use bundler resolution and do NOT use `.js` on relative imports.
- **Database — Prisma 7 + PostgreSQL only.** Never use SQLite or TypeORM. Accessed through the global `PrismaService`; models in `apps/api/prisma/schema.prisma`.
  - Prisma 7 uses the new **`prisma-client`** generator. The client is generated into `apps/api/src/generated/prisma` (gitignored) and imported from there (e.g. `import { PrismaClient } from '../generated/prisma/client.js'`), NOT from `@prisma/client`.
  - The connection URL is NOT in `schema.prisma`. The CLI reads it from `apps/api/prisma.config.ts`; the runtime client connects through the **`@prisma/adapter-pg`** driver adapter (`PrismaService` constructs `new PrismaPg({ connectionString: DATABASE_URL })`).
  - **Schema changes go through MIGRATIONS, never `db push`/drop-and-recreate.** Bringing the stack up applies committed migrations with `prisma migrate deploy` (forward-only, never drops data). Migration files live in `apps/api/prisma/migrations/` (outside `src`, version-controlled). To author a schema change locally, edit `schema.prisma` then run `prisma migrate dev --name <change>` to generate a new migration; both dev and production apply with `prisma migrate deploy`.
- **Auth is stateless JWT.** Do NOT reintroduce server-side session storage or a token blacklist. Refresh tokens are verified by signature/expiry only; logout just clears cookies. Keep access tokens short-lived.
- **Client mode is selected by the `x-client-type` header** (`web` | `mobile`, see `cookie.util.ts` / `@nestjs-auth/shared-types`). Web clients get httpOnly cookies + a CSRF token; mobile clients get tokens in the response body. CSRF is enforced for web clients on non-safe methods via the `x-csrf-token` header.
- **Validation — Zod v4 only.** Never add `class-validator` / `class-transformer`.
- **Redis** is wired via the global `RedisService` (ioredis) and backs the rate limiter (`@nestjs/throttler`).

## Authorization (permission-based RBAC)

- Permissions are a dev-defined catalog in `apps/api/src/common/authorization/permissions.ts` (convention `action:resource`, e.g. `write:blog`). Only catalog permissions can be assigned to roles.
- Roles are dynamic PostgreSQL records bundling permissions, managed at runtime via the roles API (`manage:roles` permission required). Built-in roles live in `apps/api/src/common/authorization/default-roles.ts` and are seeded idempotently on boot.
- Guards (`JwtAuthGuard`, `RolesGuard`, `PermissionsGuard`, `CsrfGuard`) are registered **globally** — protect routes with `@Permissions(...)` (AND semantics) or `@Roles(...)` only. Never add `@UseGuards` for them. Use `@Public()` to bypass auth.
- Effective permissions = union of the user's roles' permissions, resolved **fresh per request**. Don't cache in a way that delays permission changes.

## DTOs (Zod v4)

Define the schema in `libs/shared-types`, then wrap it with `createZodDto` in the API; the global `ZodValidationPipe` applies it automatically.

```typescript
// libs/shared-types/src/auth.schemas.ts
import { z } from 'zod';
export const createThingSchema = z.strictObject({
  email: z.email(),
  name: z.string().min(1),
});

// apps/api/src/.../create-thing.dto.ts
import { createThingSchema } from '@nestjs-auth/shared-types';
import { createZodDto } from '../../common/validation/zod-dto.js';
export class CreateThingDto extends createZodDto(createThingSchema) {}
```

Use `z.strictObject`, `z.email()` and other v4 top-level formats. Export schemas (reusable).

## Shared UI (`@creditok/ui`)

- `libs/ui` is the shadcn/ui home (`style: new-york`, base color `zinc`, see `libs/ui/components.json`). Add components here with the shadcn CLI or by hand; they belong to the design system, not to a single app.
- It exports component source (`@creditok/ui`) plus the global stylesheet/design tokens (`@creditok/ui/styles/globals.css`). Consumers (web) enable `transpilePackages: ['@creditok/ui']` in `next.config.mjs`, import the stylesheet once in the root layout, and scan `libs/ui/src` in their Tailwind `content`. No build step — Next compiles the source.
- Keep it presentational. Component primitives (Radix), variants (`class-variance-authority`), and the `cn` helper only. No data fetching, auth, or app state.
- **React types pin:** `pnpm.overrides` in the root `package.json` pin `@types/react`/`@types/react-dom` to a single version workspace-wide. This is required because mobile is on React 18 and web on React 19; without a single types version the hoisted `next` package drags React 18 types into web's compile and breaks Next 15's generated `LayoutProps` typegen. Don't remove the override.

## Local development

- `pnpm dev` — **one command, Nx-orchestrated** (`nx run-many -t serve dev`). The backend runs in Docker and the frontend runs natively on the host:
  - `api:serve` is an Nx **continuous task** that runs `docker compose up postgres redis api` — Postgres + Redis + the API container (hot reload, applies migrations via `migrate deploy` on boot).
  - `web:dev` runs the Next.js app natively (port 3001), talking to the API at `localhost:3000`.
- The DB is persisted in a named volume and is **never wiped** on `up`. `pnpm dev:down` stops the stack; `pnpm dev:logs` tails the API container. There is intentionally **no** `dev:reset`/`down -v` script — wiping volumes must be done manually and deliberately.
- `pnpm web` — run only the Next.js app (port 3001). `pnpm mobile` — run the Expo app.

## Workflow

- No narrating comments — comments explain intent/trade-offs only.
- After substantive edits, ensure `pnpm build` (`nx run-many -t build`) and `pnpm lint` pass.
- The API build runs `prisma generate` first (the generated client is gitignored), so regenerate after schema changes.
