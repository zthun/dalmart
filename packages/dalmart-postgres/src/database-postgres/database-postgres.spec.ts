import { ZDatabaseRelationalTest } from "@zthun/dalmart-test";
import { PostgresMemoryServer } from "postgres-memory-server";
import { afterEach, beforeEach, describe } from "vitest";

import { ZDatabasePostgres } from "./database-postgres.mjs";

describe("Postgres", () => {
  const database = "dalmart";

  let server: PostgresMemoryServer;

  beforeEach(async () => {
    server = await PostgresMemoryServer.create();
  });

  afterEach(async () => {
    await server.stop();
  });

  const createTestTarget = () =>
    new ZDatabasePostgres({ url: server.getUri(), database });

  ZDatabaseRelationalTest({ createTestTarget });
});
