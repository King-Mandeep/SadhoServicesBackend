import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './schemas',
  schema: './schemas/allTable.js',
  dialect: 'mysql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
