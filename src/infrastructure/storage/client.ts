import { drizzle } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { openDatabaseSync } from "expo-sqlite";

import migrations from "@/drizzle/migrations";
import * as schema from "@/infrastructure/storage/schema";

const DATABASE_NAME = "q!?.db";

export const expoDb = openDatabaseSync(DATABASE_NAME);
expoDb.execSync("PRAGMA foreign_keys = ON;");
expoDb.execSync("PRAGMA journal_mode = WAL;");

export const db = drizzle(expoDb, { schema });

/**
 * Applies any pending Drizzle SQLite migrations to the local database.
 *
 * @returns Resolves once all bundled SQL migrations have been applied.
 */
export async function runMigrations(): Promise<void> {
  await migrate(db, migrations);
}
