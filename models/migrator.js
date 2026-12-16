import database from "/infra/database.js";
import { resolve } from "node:path";
import migrationRunner from "node-pg-migrate";

async function runMigrations(dryRun = undefined) {
  let dbClient;
  try {
    dbClient = await database.getNewClient();
    const defaultMigrationOptions = {
      dbClient: dbClient,
      databaseUrl: process.env.DATABASE_URL,
      dryRun: true,
      dir: resolve("infra", "migrations"),
      direction: "up",
      verbose: true,
      migrationsTable: "pgmigrations",
    };
    return await migrationRunner({
      ...defaultMigrationOptions,
      dryRun: dryRun || true,
    });
  } catch (e) {
    console.error(e);
    throw e;
  } finally {
    await dbClient?.end();
  }
}
const migrator = {
  runMigrations,
};

export default migrator;
