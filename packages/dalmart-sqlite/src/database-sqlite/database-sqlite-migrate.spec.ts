import { resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ZDatabaseSqlite } from "./database-sqlite.mjs";
import { ZDatabaseSqliteMigrate } from "./database-sqlite-migrate.mjs";

describe("DatabaseSqliteMigrate", () => {
  const query = "SELECT name FROM sqlite_master WHERE type='table'";

  let db: ZDatabaseSqlite;

  beforeEach(() => {
    db = new ZDatabaseSqlite();
  });

  afterEach(() => {
    db.close();
  });

  const createTestTarget = () => {
    const dirname = import.meta.dirname;
    const migrations = resolve(dirname, "../../__test/migrations/*.sql");
    return new ZDatabaseSqliteMigrate(migrations, db);
  };

  describe("Forward", () => {
    it("should migrate the database and add the necessary tables", async () => {
      // Arrange.
      const target = createTestTarget();

      // Act.
      await target.migrate();
      const sql = await db.sql(query);
      const actual = await db.query(sql);

      // Assert.
      expect(actual).toContainEqual({ name: "pokemon" });
      expect(actual).toContainEqual({ name: "types" });
      expect(actual).toContainEqual({ name: "pokemon_types" });
    });
  });

  describe("Backward", () => {
    it("should revert the migrations", async () => {
      // Arrange.
      const target = createTestTarget();
      await target.migrate();

      // Act.
      await target.migrate("0");
      const sql = await db.sql(query);
      const actual = await db.query(sql);

      // Assert.
      expect(actual).toEqual([{ name: "__dalmart_migrations" }]);
    });
  });
});
