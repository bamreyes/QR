import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

function sqlRawPlugin() {
  return {
    name: "sql-raw-loader",
    transform(code: string, id: string) {
      if (id.endsWith(".sql")) {
        return {
          code: `export default ${JSON.stringify(code)};`,
          map: null,
        };
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [sqlRawPlugin()],
  resolve: {
    alias: [
      {
        find: "@/drizzle",
        replacement: fileURLToPath(new URL("./drizzle", import.meta.url)),
      },
      {
        find: "@",
        replacement: fileURLToPath(new URL("./src", import.meta.url)),
      },
    ],
  },
  test: {
    environment: "node",
    include: ["src/domain/**/*.test.ts"],
    passWithNoTests: true,
  },
});
