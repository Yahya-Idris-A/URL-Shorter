import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) };

// Database khusus tes, terpisah dari DATABASE_URL agar data asli tidak pernah tersentuh.
const testDatabaseUrl = "postgresql://postgres:postgres@localhost:5433/url_shorter_test";

export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: "unit", include: ["tests/*.unit.test.ts"] } },
      {
        resolve: { alias },
        test: {
          name: "db",
          include: ["tests/*.db.test.ts"],
          globalSetup: "tests/db-setup.ts",
          env: {
            DATABASE_URL: testDatabaseUrl,
            RATE_LIMIT_SECRET: "rahasia-khusus-tes",
          },
        },
      },
    ],
  },
});
