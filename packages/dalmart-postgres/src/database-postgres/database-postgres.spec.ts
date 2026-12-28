import { ZDatabaseRelationalTest } from "@zthun/dalmart-test";
import { PostgresMemoryServer } from "postgres-memory-server";
import { describe, onTestFinished } from "vitest";

import { ZDatabasePostgres } from "./database-postgres.mjs";

describe("Postgres", () => {
  const database = "dalmart";

  const createTestTarget = async () => {
    const server = await PostgresMemoryServer.create({ database });
    // Finish hooks run in reverse order, so the suite closes the pool first.
    onTestFinished(() => server.stop());
    return new ZDatabasePostgres({ url: server.getUri(), database });
  };

  ZDatabaseRelationalTest({ createTestTarget });
});
