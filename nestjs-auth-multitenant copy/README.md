<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Local development with Docker

The fastest way to run everything (NestJS app + PostgreSQL + Redis) locally:

```bash
npm run dev          # build images and start the full stack (app on :3000)
npm run dev:logs     # follow the app logs
npm run dev:down     # stop the stack
npm run dev:reset    # stop and wipe the database/redis volumes
```

`npm run dev` runs `docker compose up --build`. On start the app container
generates the Prisma client, pushes the schema to Postgres, and runs in watch
mode with your source mounted for hot reload. Postgres and Redis are reachable
from the app at the `postgres` and `redis` hostnames (and exposed on
`localhost:5432` / `localhost:6379` for your tools). Config comes from `.env`,
with `DATABASE_URL`/`REDIS_HOST` overridden in `docker-compose.yml` to point at
the compose services.

## Database setup (Prisma + PostgreSQL)

This project uses [Prisma](https://www.prisma.io/) with PostgreSQL. Set
`DATABASE_URL` in your `.env` to a running PostgreSQL instance, then:

```bash
# generate the Prisma client
$ npm run prisma:generate

# create/apply migrations in development
$ npm run prisma:migrate

# apply migrations in production
$ npm run prisma:deploy
```

## Roles & permissions (RBAC)

Authorization is permission-based. Permissions are a developer-defined catalog;
roles are dynamic records (stored in PostgreSQL) that bundle permissions and can
be managed at runtime via the API.

- **Add a permission:** add one line to `src/common/authorization/permissions.ts`
  (convention `action:resource`, e.g. `write:blog`).
- **Built-in roles** (`user`, `admin`, `super_admin`, `owner`) are defined in
  `src/common/authorization/default-roles.ts` and seeded on boot.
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

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
