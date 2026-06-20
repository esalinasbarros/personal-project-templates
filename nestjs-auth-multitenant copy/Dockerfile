# syntax=docker/dockerfile:1

# ---- base: shared OS deps (openssl is required by Prisma) ----
FROM node:22-slim AS base
WORKDIR /usr/src/app
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

# ---- dev: full deps + hot reload (used by docker compose) ----
FROM base AS dev
ENV NODE_ENV=development
COPY package*.json ./
COPY prisma ./prisma
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "run", "start:dev"]

# ---- build: compile to dist ----
FROM base AS build
ENV NODE_ENV=development
COPY package*.json ./
COPY prisma ./prisma
RUN npm install
COPY . .
RUN npm run build

# ---- prod: lean runtime image ----
# The Prisma client is generated + compiled in the build stage and shipped in
# dist; driver adapters need no query-engine binary, so no generate step here.
FROM base AS prod
ENV NODE_ENV=production
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=build /usr/src/app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/src/main"]
