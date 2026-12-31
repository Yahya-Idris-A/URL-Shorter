import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { requireEnv } from "@/lib/env";
import * as schema from "./schema";

function createDb() {
  const pool = new Pool({
    connectionString: requireEnv("DATABASE_URL"),
    max: 5,
    connectionTimeoutMillis: 10_000,
  });
  pool.on("error", (error) => console.error("Koneksi database terputus", error));
  attachDatabasePool(pool);
  return drizzle(pool, { schema });
}

// Disimpan di globalThis agar hot reload tidak membuat pool baru terus-menerus.
const store = globalThis as { __db?: ReturnType<typeof createDb> };

export function getDb() {
  return (store.__db ??= createDb());
}
