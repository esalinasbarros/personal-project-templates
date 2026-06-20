# syntax=docker/dockerfile:1
# Build context is the MONOREPO ROOT (see docker-compose.yml) so the API can
# resolve its workspace dependency @nestjs-auth/shared-types.

# ---- base: OS deps (openssl is required by Prisma) + pnpm ----
FROM node:22-slim AS base
WORKDIR /usr/src/app
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# ---- deps: install the workspace (api + shared-types) ----
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY libs/shared-types/package.json libs/shared-types/package.json
RUN pnpm install --frozen-lockfile

# ---- build: compile shared-types, generate Prisma client, build api ----
FROM deps AS build
ENV NODE_ENV=development
COPY . .
RUN pnpm --filter @nestjs-auth/shared-types build \
  && pnpm --filter @nestjs-auth/api exec prisma generate \
  && pnpm --filter @nestjs-auth/api build

# ---- dev: full deps + source, hot reload (used by docker compose) ----
FROM deps AS dev
ENV NODE_ENV=development
COPY . .
RUN pnpm --filter @nestjs-auth/shared-types build
EXPOSE 3000
# The actual boot command (prisma generate + db push + start) lives in compose.
CMD ["pnpm", "--filter", "@nestjs-auth/api", "start:dev"]

# ---- prod: lean runtime image ----
FROM base AS prod
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY libs/shared-types/package.json libs/shared-types/package.json
RUN pnpm install --frozen-lockfile
COPY --from=build /usr/src/app/libs/shared-types/dist libs/shared-types/dist
COPY --from=build /usr/src/app/apps/api/dist apps/api/dist
COPY --from=build /usr/src/app/apps/api/src/generated apps/api/src/generated
WORKDIR /usr/src/app/apps/api
EXPOSE 3000
CMD ["node", "dist/main"]
