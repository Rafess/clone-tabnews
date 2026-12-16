import { createRouter } from "next-connect";
import database from "infra/database.js";
import controller from "infra/controller.js";

const router = createRouter();
router.get(getHandler); // precisa de uma função que tem req e res;

export default router.handler(controller.errorHandlers);

async function getHandler(req, res) {
  const databaseName = process.env.POSTGRES_DB;

  const updatedAt = new Date().toISOString();
  const serverVersion = await database.query("SHOW server_version");
  const serverVersionValue = serverVersion.rows[0].server_version;
  const maxConnectionsResult = await database.query("SHOW max_connections;");
  const maxConnectionsValue = maxConnectionsResult.rows[0].max_connections;
  const openedConnectionsResult = await database.query({
    text: "SELECT count(*)::int as opened_connections FROM pg_stat_activity WHERE state = 'active' AND datname= $1;",
    values: [databaseName],
  });
  const openedConnectionsValue =
    openedConnectionsResult.rows[0].opened_connections;
  res.status(200).json({
    updated_at: updatedAt,
    dependencies: {
      database: {
        opened_connections: openedConnectionsValue,
        max_connections: maxConnectionsValue,
        version: serverVersionValue,
      },
    },
  });
}
