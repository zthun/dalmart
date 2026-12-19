import { describe, expect, it } from "vitest";

import { ZDatabaseSqlite } from "./database-sqlite.mjs";

describe("Sqlite", () => {
  const createTestTarget = () => {
    return new ZDatabaseSqlite();
  };

  describe("Query", () => {
    it("should read all rows that match a given filter", () => {
      // Arrange.
      createTestTarget();

      // Act.
      // TODO

      // Assert.
      expect(true).toBe(true);
    });
  });
});
