import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

const SERVER = "postgresql://postgres:postgres@localhost:5433";

export default async function setup() {
  const admin = new Client(`${SERVER}/postgres`);
  await admin.connect();
  await admin.query("DROP DATABASE IF EXISTS url_shorter_test WITH (FORCE)");
  await admin.query("CREATE DATABASE url_shorter_test");
  await admin.end();

  const client = new Client(`${SERVER}/url_shorter_test`);
  await client.connect();
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.end();
}
