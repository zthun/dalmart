import { ZDatabaseRelationalTest } from "@zthun/dalmart-test";
import { describe } from "vitest";

import { ZDatabasePostgres } from "./database-postgres.mjs";

describe("Postgres", () => {
  ZDatabaseRelationalTest({ createTestTarget: () => new ZDatabasePostgres() });
});
