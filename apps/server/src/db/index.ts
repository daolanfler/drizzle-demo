import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configured = process.env.DATABASE_FILE;
const dbFile = configured && configured !== ":memory:" ? configured : (configured === ":memory:" ? ":memory:" : path.resolve(__dirname, "../../db.sqlite"));
export const sqlite = new Database(dbFile);
export const db = drizzle(sqlite);

export function runMigrations() {
  const migrationsFolder = path.resolve(__dirname, "../../drizzle");
  migrate(db, { migrationsFolder });
}
