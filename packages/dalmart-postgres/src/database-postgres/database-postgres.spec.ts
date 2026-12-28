import { ZDatabaseRelationalTest } from "@zthun/dalmart-test";
import { PostgresMemoryServer } from "postgres-memory-server";
import { describe, onTestFinished } from "vitest";

import { ZDatabasePostgres } from "./database-postgres.mjs";

describe("Postgres", () => {
  // PGlite stands in for a PostgreSQL server in unit tests. The pg pool talks
  // to it through the node-postgres integration.
  const createTestTarget = async () => {
    const database = "dalmart";
    const server = await PostgresMemoryServer.create({ database });
    const url = server.getUri();

    onTestFinished(() => server.stop());

    return new ZDatabasePostgres({ url, database });
  };

  ZDatabaseRelationalTest({ createTestTarget });
});
