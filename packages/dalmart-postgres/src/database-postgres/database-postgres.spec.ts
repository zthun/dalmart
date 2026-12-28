import { ZDatabaseRelationalTest } from "@zthun/dalmart-test";
import { describe } from "vitest";

import { ZDatabasePostgres } from "./database-postgres.mjs";

describe.todo("Postgres", () => {
  ZDatabaseRelationalTest({ createTestTarget: () => new ZDatabasePostgres() });
});
