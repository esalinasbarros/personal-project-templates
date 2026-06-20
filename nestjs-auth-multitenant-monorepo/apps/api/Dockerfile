# syntax=docker/dockerfile:1
# Build context is the repo ROOT (pnpm workspace), not apps/api.

# ---- base: OS deps (openssl for Prisma) + pnpm via corepack ----
FROM node:22-slim AS base
WORKDIR /repo
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable

# ---- deps: install the whole workspace from the lockfile ----
FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml .npmrc ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY libs/shared-types/package.json libs/shared-types/package.json
COPY libs/ui/package.json libs/ui/package.json
RUN pnpm install --frozen-lockfile

# ---- dev: full source + hot reload (used by docker compose) ----
FROM deps AS dev
ENV NODE_ENV=development
COPY . .
WORKDIR /repo/apps/api
EXPOSE 3000
CMD ["pnpm", "start:dev"]

# ---- build: compile the api ----
FROM deps AS build
ENV NODE_ENV=development
COPY . .
RUN pnpm --filter @app/api build

# ---- prod: lean runtime. The Prisma client is compiled into dist and driver
# adapters need no engine binary, so there is no generate step here. ----
FROM base AS prod
ENV NODE_ENV=production
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml .npmrc ./
COPY apps/api/package.json apps/api/package.json
# shared-types is a types-only workspace dep (erased at compile); its package.json
# is needed so pnpm can resolve the workspace:* link.
COPY libs/shared-types/package.json libs/shared-types/package.json
RUN pnpm install --frozen-lockfile --prod --filter @app/api
COPY --from=build /repo/apps/api/dist apps/api/dist
COPY --from=build /repo/apps/api/prisma apps/api/prisma
WORKDIR /repo/apps/api
EXPOSE 3000
CMD ["node", "dist/src/main"]
