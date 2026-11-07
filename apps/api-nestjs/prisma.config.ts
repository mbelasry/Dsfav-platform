// Prisma 7 reads the datasource URL from here (schema files no longer accept `url`).
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: { url: env('DATABASE_URL') },
});
