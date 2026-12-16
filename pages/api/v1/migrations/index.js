import controller from "/infra/controller.js";
import { createRouter } from "next-connect";
import migrationRunner from "node-pg-migrate";
import { resolve } from "node:path";
import database from "infra/database.js";

const router = createRouter();
router.post(postHandler).get(getHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(req, res) {
  const method = req.method.toLowerCase();
  return await startDbClient(method)
    .then((pendingMigrations) => res.status(200).json(pendingMigrations))
    .catch((e) => {
      console.log("erro no migrations GET: ", e);
      return e;
    });
}

async function postHandler(req, res) {
  const method = req.method.toLowerCase();
  console.log("method", method);
  return await startDbClient(method)
    .then((migratedMigrations) => {
      if (migratedMigrations.length > 0) {
        return res.status(201).json(migratedMigrations);
      }
      return res.status(200).json(migratedMigrations);
    })
    .catch((e) => {
      console.log("erro no migrations post: ", e);
      return e;
    });
}

const startDbClient = async (method) => {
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
      dryRun: method === "get",
    });
  } catch (e) {
    console.error(e);
    throw e;
  } finally {
    await dbClient.end();
  }
};
