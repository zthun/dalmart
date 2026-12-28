import { resolve } from "node:path";
import { Readable } from "node:stream";

import type { IZDatabaseRelational } from "@zthun/dalmart-db";
import { describe, expect, it, onTestFinished } from "vitest";

/**
 * Configures {@link ZDatabaseRelationalTest}.
 */
export interface ZDatabaseRelationalTestOptions {
  /**
   * Creates the database under test for each test. The suite prepares the
   * schema and seed data before each test and calls `close` when the test
   * finishes when the target provides one.
   */
  createTestTarget: () => IZDatabaseRelational & { close?: () => void };
}

/**
 * Registers the shared relational database tests for an adapter. The suite
 * covers preparing statements, executing scripts, reading rows, and writing
 * rows through {@link IZDatabaseRelational}.
 *
 * Wrap the call in a `describe` block that names the adapter so test reports
 * identify the implementation under test.
 *
 * @param options -
 *        The factory that creates the database under test.
 */
export function ZDatabaseRelationalTest(
  options: ZDatabaseRelationalTestOptions,
): void {
  const dirname = import.meta.dirname;
  const scripts = "../../__test/migrations/20261219001.do.create-database.sql";
  const migrations = resolve(dirname, scripts);

  const createTestTarget = async () => {
    const target = options.createTestTarget();
    onTestFinished(() => target.close?.());

    const migration = target.migrator(migrations);
    await migration.migrate();

    const insert = `
          INSERT INTO pokemon (id, name) 
          VALUES (?, ?), (?, ?), (?, ?)`;

    const params = [1n, "bulbasaur", 2n, "ivysaur", 3n, "venusaur"];
    await target.run(await target.sql(insert), params);

    return target;
  };

  describe("Sql", () => {
    it("should return a rejected promise if the statement cannot be built", async () => {
      // Arrange.
      const target = await createTestTarget();
      const naughty = `SELECT * from pokemon_type`;

      // Act.
      const actual = target.sql(naughty);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });
  });

  describe("Exec", () => {
    it("should return a rejected promise if the execution fails", async () => {
      // Arrange.
      const target = await createTestTarget();
      const naughty = `SELECT * from pokemon_type`;
      const stream = Readable.from(naughty);

      // Act.
      const actual = target.exec(stream);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });
  });

  describe("Query", () => {
    it("should insert parameterized data with proper escaping", async () => {
      // Arrange.
      const target = await createTestTarget();
      const name = "Ash's bulbasaur";
      const sql = await target.sql(`
          INSERT INTO pokemon (id, name) 
          VALUES (:id, :name)`);

      await target.run(sql, { id: 83, name });

      // Act.
      const [actual] = await target.query(
        await target.sql(`
          SELECT 
            id, 
            name 
          FROM 
            pokemon 
          WHERE name = :name`),
        { name },
      );

      // Assert.
      expect(actual["name"]).toEqual(name);
    });

    it("should be able to read rows inserted into the database", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = await target.sql("SELECT id, name FROM pokemon ORDER BY id");

      // Act.
      const actual = await target.query(sql);

      // Assert.
      expect(actual).toEqual([
        { id: 1n, name: "bulbasaur" },
        { id: 2n, name: "ivysaur" },
        { id: 3n, name: "venusaur" },
      ]);
    });

    it("should return an empty list of rows if a non read query is given", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = await target.sql(`
        INSERT INTO pokemon (id, name) 
        VALUES (4, 'squirtle')`);

      // Act.
      const actual = await target.query(sql);

      // Assert.
      expect(actual).toEqual([]);
    });

    it("should read an integer that exceeds the safe range as a bigint", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = await target.sql("SELECT ? AS id");

      // Act.
      const [actual] = await target.query(sql, [9007199254740993n]);

      // Assert.
      expect(actual["id"]).toBe(9007199254740993n);
    });

    it("should read back an out-of-range integer written from a bigint parameter", async () => {
      // Arrange.
      const target = await createTestTarget();
      const insert = await target.sql(`
        INSERT INTO pokemon (id, name) 
        VALUES (?, ?)`);
      await target.run(insert, [9007199254740993n, "ganymede"]);

      // Act.
      const [actual] = await target.query(
        await target.sql("SELECT id FROM pokemon WHERE name = ?"),
        ["ganymede"],
      );

      // Assert.
      expect(actual["id"]).toBe(9007199254740993n);
    });

    it("should reject a named binding that includes a ':' prefix", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = await target.sql("SELECT :id AS id");

      // Act.
      const actual = target.query(sql, { ":id": 7 });

      // Assert.
      await expect(actual).rejects.toThrow(Error);
    });
  });

  describe("Run", () => {
    it("should return a rejected promise if the invocation fails due to conflicts", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = await target.sql(`
        INSERT INTO pokemon (id, name) 
        VALUES (1, 'bulbasaur')`);

      // Act.
      const actual = target.run(sql);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });

    it("should return the total number of rows affected", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = await target.sql(`
        INSERT INTO pokemon (id, name) 
        VALUES (4, 'squirtle')`);

      // Act.
      const actual = await target.run(sql);

      // Assert.
      expect(actual).toEqual(1);
    });

    it("should return 0 for a select statement", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = await target.sql("SELECT * FROM pokemon");

      // Act.
      const actual = await target.run(sql);

      // Assert.
      expect(actual).toEqual(0);
    });

    it("should reject a named binding that includes a ':' prefix", async () => {
      // Arrange.
      const target = await createTestTarget();
      const sql = await target.sql(`
        INSERT INTO pokemon (id, name) 
        VALUES (:id, :name)`);

      // Act.
      const actual = target.run(sql, { ":id": 83, name: "bulbasaur" });

      // Assert.
      await expect(actual).rejects.toThrow(Error);
    });
  });

  describe("Migrate", () => {
    const query = "SELECT * from __dalmart_migrations";

    describe("Forward", () => {
      it("should migrate the database and add the necessary tables", async () => {
        // Arrange.
        const target = await createTestTarget();
        const migrator = target.migrator(migrations);

        // Act.
        await migrator.migrate("0");
        await migrator.migrate();
        const sql = await target.sql(query);
        const [actual] = await target.query(sql);

        // Assert.
        expect(actual.version).toEqual(0n);
      });
    });

    describe("Backward", () => {
      it("should revert the migrations", async () => {
        // Arrange.
        const target = await createTestTarget();
        const migrator = target.migrator(migrations);

        // Act.
        await migrator.migrate("0");
        const sql = await target.sql(query);
        const actual = await target.query(sql);

        // Assert.
        expect(actual.length).toEqual(0);
      });
    });
  });
}
