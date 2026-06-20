import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Prisma 7 moved the CLI's datasource connection out of schema.prisma into here.
// The application itself connects via a driver adapter (see PrismaService).
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  // process.env (not env()) so `prisma generate` works at build time without a
  // DATABASE_URL set; migrate / db push still require it at run time.
  datasource: {
    url: process.env.DATABASE_URL ?? '',
  },
});
