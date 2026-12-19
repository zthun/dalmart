import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { ZDatabaseSqlite } from "./database-sqlite.mjs";

describe("Sqlite", () => {
  const createTestTarget = async () => {
    const dirname = import.meta.dirname;
    const target = new ZDatabaseSqlite();
    onTestFinished(() => target.close());

    const create = "../../__test/migrations/20261219001.do.create-database.sql";
    const script = await readFile(resolve(dirname, create), "utf8");
    await target.exec(script);

    await target.transact(
      "INSERT INTO pokemon (id, name) VALUES (?, ?), (?, ?), (?, ?)",
      [1, "bulbasaur", 2, "ivysaur", 3, "venusaur"],
    );

    return target;
  };

  describe("Exec", () => {
    it("should return a rejected promise if the execution fails", async () => {
      // Arrange.
      const target = await createTestTarget();
      const script = `SELECT * from pokemon_type`;

      // Act.
      const actual = target.exec(script);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });
  });

  describe("Query", () => {
    it("should insert parameterized data with proper escaping", async () => {
      // Arrange.
      const target = await createTestTarget();
      const name = "Ash's bulbasaur";
      await target.transact(
        "INSERT INTO pokemon (id, name) VALUES (:id, :name)",
        { id: 83, name },
      );

      // Act.
      const [actual] = await target.query(
        `SELECT id, name FROM pokemon WHERE name = :name`,
        { name },
      );

      // Assert.
      expect(actual["name"]).toEqual(name);
    });

    it("should be able to read rows inserted into the database", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = "SELECT id, name FROM pokemon ORDER BY id";

      // Act.
      const actual = await target.query(sql);

      // Assert.
      expect(actual).toEqual([
        { id: 1, name: "bulbasaur" },
        { id: 2, name: "ivysaur" },
        { id: 3, name: "venusaur" },
      ]);
    });

    it("should return a rejected promise if the table does not exist", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = "SELECT * FROM pokemon_type";

      // Act.
      const actual = target.query(sql);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });
  });

  describe("Transact", () => {
    it("should return a rejected promise if the transaction fails", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = "INSERT INTO pokemon (id, name) VALUES (1, 'bulbasaur')";

      // Act.
      const actual = target.transact(sql);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });
  });
});
