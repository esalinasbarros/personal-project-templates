# Project Conventions

Nx monorepo (pnpm workspaces). NestJS authentication service + Next.js frontend. Keep these in mind for every change.

## Monorepo layout

- **Package manager is pnpm** (`pnpm-workspace.yaml`); never use npm/yarn. Workspace packages: `@app/api`, `@app/web`, `@app/shared-types`.
- **Nx** orchestrates tasks via per-project `project.json` (`nx:run-commands` wrapping each app's own scripts). Run with `pnpm nx <target> <project>` or `pnpm nx run-many -t <target>`. Cross-project ordering is via `dependsOn: ["^build"]`.
  - `apps/api` — NestJS service (TypeScript `nodenext`, compiles to CommonJS; relative imports MUST include the `.js` extension).
  - `apps/web` — Next.js (App Router, Next 15 / React 19).
  - `libs/shared-types` — framework-free TS contracts shared by api and web (built CommonJS package; import as `@app/shared-types`).
- New runtime deps go in the consuming package's `package.json`, not the root (pnpm strict linking — a dep must be declared to be resolvable).

## Architecture & non-negotiables

- **ESM imports**: relative imports MUST include the `.js` extension (e.g. `import { X } from './x.js'`).
- **Database — Prisma + PostgreSQL only.** Never use SQLite or TypeORM. The DB is accessed through the global `PrismaService`; models live in `prisma/schema.prisma`. Local dev applies the schema with `prisma db push`; production uses `prisma migrate deploy`.
- **Auth is stateless JWT.** Do NOT reintroduce server-side session storage or a token blacklist (they don't scale horizontally). Refresh tokens are verified by signature/expiry only; logout just clears cookies. Keep access tokens short-lived.
- **Validation — Zod v4 only.** Never add `class-validator` / `class-transformer`.
- **Redis** is wired via the global `RedisService` (ioredis) and backs the rate limiter (`@nestjs/throttler`). Use it for caching / pub-sub as needed.

## Authorization (permission-based RBAC)

- Permissions are a dev-defined catalog in `src/common/authorization/permissions.ts` (convention `action:resource`, e.g. `write:blog`). Add new permissions there; only catalog permissions can be assigned to roles.
- Roles are dynamic PostgreSQL records bundling permissions, managed at runtime via the roles API (`manage:roles` permission required). Built-in roles live in `src/common/authorization/default-roles.ts` and are seeded idempotently on boot.
- Guards (`JwtAuthGuard`, `RolesGuard`, `PermissionsGuard`) are registered **globally** — protect routes with `@Permissions(...)` (AND semantics) or `@Roles(...)` (coarse, hierarchy-aware) only. Never add `@UseGuards` for them. Use `@Public()` to bypass auth.
- A user's effective permissions = the union of their roles' permissions, resolved **fresh per request**. Don't cache in a way that delays permission changes taking effect.

## DTOs (Zod v4)

Define a schema and wrap it with `createZodDto`; the global `ZodValidationPipe` applies it automatically.

```typescript
import { z } from 'zod';
import { createZodDto } from '../../common/validation/zod-dto.js';

export const createThingSchema = z.strictObject({
  email: z.email(),
  name: z.string().min(1),
});

export class CreateThingDto extends createZodDto(createThingSchema) {}
```

Use `z.strictObject`, `z.email()` and other v4 top-level formats. Export schemas (reusable).

## Local development

- `pnpm dev` — `nx run-many -t serve`: starts both apps in their own Nx tabs. **api** (`serve`) runs the Docker stack (Postgres + Redis + Nest api :3000, schema applied via `prisma db push` on boot); **web** (`serve`) runs `next dev` natively at :3001 (the frontend is NOT dockerized). 
- `pnpm dev:api` / `pnpm dev:web` to run just one. `pnpm stack:down` / `pnpm stack:reset` (wipes volumes) / `pnpm stack:logs` manage the Docker backend stack.
- The api's `.env` lives at `apps/api/.env`.

## Workflow

- No narrating comments — comments explain intent/trade-offs only.
- After substantive edits, ensure the build (`pnpm nx run-many -t build`) and the linter pass.
