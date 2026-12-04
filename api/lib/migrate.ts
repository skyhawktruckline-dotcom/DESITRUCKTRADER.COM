import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { env } from "./env";

export async function migrateDatabase() {
  const connection = await mysql.createConnection(env.databaseUrl);
  try {
    const db = drizzle(connection);
    const here = path.dirname(fileURLToPath(import.meta.url));
    const bundled = path.resolve(here, "db/migrations");
    const source = path.resolve(process.cwd(), "db/migrations");
    await migrate(db, { migrationsFolder: here.endsWith("dist") ? bundled : source });
  } finally {
    await connection.end();
  }
}
