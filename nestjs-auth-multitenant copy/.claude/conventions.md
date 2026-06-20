# Project Conventions

NestJS authentication service. ESM + TypeScript `nodenext`. Keep these in mind for every change.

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

- `npm run dev` — full stack via Docker Compose (app + Postgres + Redis), hot reload.
- `npm run dev:down` / `npm run dev:reset` (wipes volumes) / `npm run dev:logs`.

## Workflow

- No narrating comments — comments explain intent/trade-offs only.
- After substantive edits, ensure `npm run build` and the linter pass.
