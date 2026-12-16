import controller from "/infra/controller.js";
import { createRouter } from "next-connect";
import migrator from "models/migrator.js";

const router = createRouter();
router.post(postHandler).get(getHandler);

export default router.handler(controller.errorHandlers);

async function getHandler(req, res) {
  const pendingMigrations = await migrator.runMigrations();
  return res.status(200).json(pendingMigrations);
}

async function postHandler(req, res) {
  const migratedMigrations = await migrator.runMigrations(false);
  if (migratedMigrations.length > 0) {
    return res.status(201).json(migratedMigrations);
  }
  return res.status(200).json(migratedMigrations);
}
