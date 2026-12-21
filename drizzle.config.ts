// Compatible with `drizzle-kit` (can be wrapped with `defineConfig` once `drizzle-kit` is installed).
export default {
  dialect: 'sqlite',
  driver: 'expo',
  schema: './src/db/schema.ts',
  out: './drizzle',
} as const;
