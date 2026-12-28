import { ZDatabaseRelationalTest } from "@zthun/dalmart-test";
import { describe } from "vitest";

import { ZDatabaseSqlite } from "./database-sqlite.mjs";

describe("Sqlite", () => {
  ZDatabaseRelationalTest({
    createTestTarget: () => Promise.resolve(new ZDatabaseSqlite()),
  });
});
