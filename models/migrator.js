import database from "/infra/database.js";
import { resolve } from "node:path";
import migrationRunner from "node-pg-migrate";

async function runMigrations(dryRun = true) {
  let dbClient;
  try {
    dbClient = await database.getNewClient();
    const defaultMigrationOptions = {
      dbClient: dbClient,
      databaseUrl: process.env.DATABASE_URL,
      dryRun: true,
      dir: resolve("infra", "migrations"),
      direction: "up",
      log: () => {},
      migrationsTable: "pgmigrations",
    };
    return await migrationRunner({
      ...defaultMigrationOptions,
      dryRun,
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
