/* v8 ignore file -- @preserve */

import { resolve } from "node:path";
import { Readable } from "node:stream";

import type { IZDatabaseRelational, ZDatabaseRow } from "@zthun/dalmart-db";
import { ZSql } from "@zthun/dalmart-db";
import type { IZFilter } from "@zthun/helpful-query";
import {
  ZFilterBinaryBuilder,
  ZFilterCollectionBuilder,
  ZFilterLogicBuilder,
  ZFilterUnaryBuilder,
  ZSortBuilder,
} from "@zthun/helpful-query";
import { describe, expect, it, onTestFinished } from "vitest";

import type { IZSchemaPokedex } from "./schema.mjs";

/**
 * Configures {@link ZDatabaseRelationalTest}.
 */
export interface ZDatabaseRelationalTestOptions {
  /**
   * Supplies a fresh, isolated database for each test. The suite migrates
   * and seeds it, then calls `close` at teardown.
   *
   * @returns
   *        A relational database or a promise that resolves to one.
   *        A rejected factory promise fails the test.
   */
  createTestTarget: () => Promise<IZDatabaseRelational> | IZDatabaseRelational;
}

/**
 * Registers the shared relational database tests for an adapter. The suite
 * checks dialect compilation, statement preparation, scripts, reads, writes,
 * and migrations through {@link IZDatabaseRelational}. It verifies that row
 * counts and non-null column counts come back as `bigint` values.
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
  const scripts = "../../__test/migrations/*.sql";
  const migrations = resolve(dirname, scripts);
  const byId = new ZSortBuilder().ascending("id").build();

  const createTestTarget = async () => {
    const target = await options.createTestTarget();
    onTestFinished(() => target.close?.());

    const migration = target.migrator(migrations);
    await migration.migrate();

    const dialect = target.dialect<IZSchemaPokedex>();

    const { sql, parameters } = dialect
      .insert("pokemon")
      .values([
        { id: 1n, name: "bulbasaur", nickname: "Bud" },
        { id: 2n, name: "ivysaur", nickname: null },
        { id: 3n, name: "venusaur", nickname: "" },
      ])
      .compile();

    const statement = await target.sql(sql);
    await target.run(statement, parameters);

    return target;
  };

  describe("Sql", () => {
    it("should return a rejected promise if the statement cannot be built", async () => {
      // Arrange.
      const target = await createTestTarget();
      const { sql } = target
        .dialect()
        .from("pokemon_type")
        .select("*")
        .compile();

      // Act.
      const actual = target.sql(sql);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });
  });

  describe("Exec", () => {
    it("should return a rejected promise if the execution fails", async () => {
      // Arrange.
      const target = await createTestTarget();
      const { sql: naughty } = target
        .dialect()
        .from("pokemon_type")
        .select("*")
        .compile();
      const stream = Readable.from(naughty);

      // Act.
      const actual = target.exec(stream);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });
  });

  describe("Count", () => {
    it("should count only rows matching the filter", async () => {
      // Arrange.
      const target = await createTestTarget();
      const filter = new ZFilterBinaryBuilder()
        .subject("id")
        .equal()
        .value(2n)
        .build();
      const { sql, parameters } = target
        .dialect<IZSchemaPokedex>()
        .from("pokemon")
        .select(ZSql.count())
        .filter(filter)
        .compile();

      // Act.
      const actual = await target.query(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual([{ count: 1n }]);
    });

    it("should exclude nulls only from the column count", async () => {
      // Arrange.
      const target = await createTestTarget();
      const { sql, parameters } = target
        .dialect<IZSchemaPokedex>()
        .from(ZSql.source("pokemon").as("p"))
        .select([
          ZSql.count().as("total"),
          ZSql.count("p.nickname").as("named"),
        ])
        .compile();

      // Act.
      const actual = await target.query(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual([{ total: 3n, named: 2n }]);
    });
  });

  describe("From", () => {
    const createJoinTarget = async () => {
      const target = await createTestTarget();
      const dialect = target.dialect<IZSchemaPokedex>();
      // Only id 2 matches, leaving unmatched rows on both sides.
      const { sql, parameters } = dialect
        .insert("types")
        .values([
          { id: 2n, name: "grass" },
          { id: 4n, name: "poison" },
        ])
        .compile();
      await target.run(await target.sql(sql), parameters);

      return async (table: ReturnType<typeof ZSql.table>) => {
        const query = dialect
          .from(table)
          .select(ZSql.source("pokemon.name").as("pokemon_name"))
          .select(ZSql.source("types.name").as("type_name"))
          .compile();
        return target.query(await target.sql(query.sql), query.parameters);
      };
    };

    it("should return every right row and only matching left rows in a right join", async () => {
      // Arrange.
      const query = await createJoinTarget();

      // Act.
      const actual = await query(
        ZSql.table("pokemon").right("types", "pokemon.id", "types.id"),
      );

      // Assert.
      expect(actual).toHaveLength(2);
      expect(actual).toEqual(
        expect.arrayContaining([
          { pokemon_name: "ivysaur", type_name: "grass" },
          { pokemon_name: null, type_name: "poison" },
        ]),
      );
    });

    it("should return every pair of rows in a cross join", async () => {
      // Arrange.
      const query = await createJoinTarget();

      // Act.
      const actual = await query(ZSql.table("pokemon").cross("types"));

      // Assert.
      expect(actual).toHaveLength(6);
      expect(actual).toEqual(
        expect.arrayContaining([
          { pokemon_name: "bulbasaur", type_name: "grass" },
          { pokemon_name: "bulbasaur", type_name: "poison" },
          { pokemon_name: "ivysaur", type_name: "grass" },
          { pokemon_name: "ivysaur", type_name: "poison" },
          { pokemon_name: "venusaur", type_name: "grass" },
          { pokemon_name: "venusaur", type_name: "poison" },
        ]),
      );
    });

    it("should preserve unmatched rows from both sides in a full join", async () => {
      // Arrange.
      const query = await createJoinTarget();

      // Act.
      const actual = await query(
        ZSql.table("pokemon").full("types", "pokemon.id", "types.id"),
      );

      // Assert.
      expect(actual).toHaveLength(4);
      expect(actual).toEqual(
        expect.arrayContaining([
          { pokemon_name: "bulbasaur", type_name: null },
          { pokemon_name: "ivysaur", type_name: "grass" },
          { pokemon_name: "venusaur", type_name: null },
          { pokemon_name: null, type_name: "poison" },
        ]),
      );
    });

    it("should select and filter columns from an aliased table", async () => {
      // Arrange.
      const target = await createTestTarget();
      const filter = new ZFilterBinaryBuilder()
        .subject("pokemon.id")
        .equal()
        .value(2n)
        .build();

      // Act.
      const { sql, parameters } = target
        .dialect<IZSchemaPokedex>()
        // Checking the removal of an alias
        .from(ZSql.source("pokemon").as("p").as())
        .select(ZSql.source("name").as("pokemon_name"))
        .select("pokemon.id")
        .filter(filter)
        .compile();
      const actual = await target.query(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual([{ id: 2n, pokemon_name: "ivysaur" }]);
    });

    it("should join two tables through a link table and sort by aliases", async () => {
      // Arrange.
      const target = await createTestTarget();
      const dialect = target.dialect<IZSchemaPokedex>();
      const types = dialect
        .insert("types")
        .values([
          { id: 1n, name: "poison" },
          { id: 2n, name: "grass" },
        ])
        .compile();
      await target.run(await target.sql(types.sql), types.parameters);
      const links = dialect
        .insert("pokemon_types")
        .values([
          { pokemon_id: 1n, type_id: 1n },
          { pokemon_id: 1n, type_id: 2n },
          { pokemon_id: 2n, type_id: 2n },
        ])
        .compile();
      await target.run(await target.sql(links.sql), links.parameters);
      const sort = new ZSortBuilder()
        .ascending("pokemon_name")
        .ascending("type")
        .build();

      // Act.
      const { sql, parameters } = dialect
        .from(
          ZSql.table(ZSql.source("pokemon_types").as("pt"))
            .left("pokemon", "pt.pokemon_id", "pokemon.id")
            .left("types", "pt.type_id", "types.id"),
        )
        .select(ZSql.source("pokemon.id").as("pokemon_id"))
        .select(ZSql.source("types.id").as("type_id"))
        .select(ZSql.source("pokemon.name").as("pokemon_name"))
        .select(ZSql.source("types.name").as("type"))
        .sort(sort)
        .compile();
      const actual = await target.query(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual([
        {
          pokemon_id: 1n,
          type_id: 2n,
          pokemon_name: "bulbasaur",
          type: "grass",
        },
        {
          pokemon_id: 1n,
          type_id: 1n,
          pokemon_name: "bulbasaur",
          type: "poison",
        },
        { pokemon_id: 2n, type_id: 2n, pokemon_name: "ivysaur", type: "grass" },
      ]);
    });

    it("should preserve unmatched rows only for left joins", async () => {
      // Arrange.
      const target = await createTestTarget();
      const dialect = target.dialect<IZSchemaPokedex>();
      const pokemon = ZSql.source("pokemon").as("p");
      const pokemonTypes = ZSql.source("pokemon_types").as("pt");

      const left = ZSql.table(pokemon).left(
        pokemonTypes,
        "p.id",
        "pt.pokemon_id",
      );

      const inner = ZSql.table(pokemon).inner(
        pokemonTypes,
        "p.id",
        "pt.pokemon_id",
      );

      // Act.
      const query = async (table: typeof left) => {
        const { sql, parameters } = dialect
          .from(table)
          .select("pt.type_id")
          .compile();
        return target.query(await target.sql(sql), parameters);
      };
      const leftRows = await query(left);
      const innerRows = await query(inner);

      // Assert.
      expect(leftRows).toEqual([
        { type_id: null },
        { type_id: null },
        { type_id: null },
      ]);
      expect(innerRows).toEqual([]);
    });
  });

  describe("Query", () => {
    it("should insert parameterized data with proper escaping", async () => {
      // Arrange.
      const target = await createTestTarget();
      const name = "Ash's bulbasaur";
      const i = target
        .dialect<IZSchemaPokedex>()
        .insert("pokemon")
        .values({ id: 83n, name })
        .compile();
      await target.run(await target.sql(i.sql), i.parameters);

      // Act.
      const q = target
        .dialect<IZSchemaPokedex>()
        .from("pokemon")
        .select(["id", "name"])
        .filter(
          new ZFilterBinaryBuilder()
            .subject("name")
            .equal()
            .value(name)
            .build(),
        )
        .compile();

      const [actual] = await target.query(
        await target.sql(q.sql),
        q.parameters,
      );

      // Assert.
      expect(actual["name"]).toEqual(name);
    });

    it("should be able to read rows inserted into the database", async () => {
      // Arrange.
      const target = await createTestTarget();
      const q = target
        .dialect<IZSchemaPokedex>()
        .from("pokemon")
        .select(["id", "name"])
        .sort(byId)
        .compile();

      // Act.
      const actual = await target.query(await target.sql(q.sql), q.parameters);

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
      const { sql, parameters } = target
        .dialect<IZSchemaPokedex>()
        .insert("pokemon")
        .values({ id: 4n, name: "squirtle" })
        .compile();

      // Act.
      const actual = await target.query(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual([]);
    });

    it("should read back an out-of-range integer written from a bigint parameter", async () => {
      // Arrange.
      const target = await createTestTarget();
      const name = "ganymede";
      const i = target
        .dialect<IZSchemaPokedex>()
        .insert("pokemon")
        .values({ id: 9007199254740993n, name })
        .compile();
      await target.run(await target.sql(i.sql), i.parameters);

      // Act.
      const q = target
        .dialect()
        .from("pokemon")
        .select("id")
        .filter(
          new ZFilterBinaryBuilder()
            .subject("name")
            .equal()
            .value(name)
            .build(),
        )
        .compile();

      const [actual] = await target.query(
        await target.sql(q.sql),
        q.parameters,
      );

      // Assert.
      expect(actual["id"]).toBe(9007199254740993n);
    });
  });

  describe("Run", () => {
    it("should return a rejected promise if the invocation fails due to conflicts", async () => {
      // Arrange.
      const target = await createTestTarget();
      const { sql, parameters } = target
        .dialect<IZSchemaPokedex>()
        .insert("pokemon")
        .values({ id: 1n, name: "bulbasaur" })
        .compile();

      // Act.
      const actual = target.run(await target.sql(sql), parameters);

      // Assert.
      await expect(actual).rejects.toBeInstanceOf(Error);
    });

    it("should return the total number of rows affected", async () => {
      // Arrange.
      const target = await createTestTarget();
      const { sql, parameters } = target
        .dialect<IZSchemaPokedex>()
        .insert("pokemon")
        .values({ id: 4n, name: "squirtle" })
        .compile();

      // Act.
      const actual = await target.run(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual(1);
    });

    it("should return 0 for a select statement", async () => {
      // Arrange.
      const target = await createTestTarget();
      const { sql, parameters } = target
        .dialect<IZSchemaPokedex>()
        .from("pokemon")
        .select("*")
        .compile();

      // Act.
      const actual = await target.run(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual(0);
    });
  });

  describe("Migrate", () => {
    describe("Forward", () => {
      it("should migrate the database and add the necessary tables", async () => {
        // Arrange.
        const target = await createTestTarget();
        const migrator = target.migrator(migrations);
        const expected = 20261228001n;

        // Act.
        await migrator.migrate("0");
        await migrator.migrate();
        const actual = await migrator.version();

        // Assert.
        expect(actual).toEqual(expected);
      });
    });

    describe("Backward", () => {
      it("should revert the migrations", async () => {
        // Arrange.
        const target = await createTestTarget();
        const migrator = target.migrator(migrations);

        // Act.
        await migrator.migrate("0");
        const actual = await migrator.version();

        // Assert.
        expect(actual).toEqual(0n);
      });
    });
  });

  describe("Filter", () => {
    it("should clear all filters and their parameters while retaining ordering", async () => {
      // Arrange.
      const target = await createTestTarget();
      const filter = new ZFilterBinaryBuilder()
        .subject("id")
        .equal()
        .value(1n)
        .build();
      const query = target
        .dialect<IZSchemaPokedex>()
        .from("pokemon")
        .select("id")
        .sort(byId);

      // Act.
      const actual = query
        .filter(filter)
        .filter(filter)
        .filter(undefined)
        .compile();

      // Assert.
      expect(actual).toEqual(query.compile());
    });

    const shouldMatch = async (expected: ZDatabaseRow[], filter: IZFilter) => {
      // Arrange.
      const target = await createTestTarget();
      const { sql, parameters } = target
        .dialect<IZSchemaPokedex>()
        .from("pokemon")
        .select("name")
        .filter(filter)
        .sort(byId)
        .compile();

      // Act.
      const actual = await target.query(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual(expected);
    };

    describe("Logic", () => {
      const firstTwo = new ZFilterBinaryBuilder()
        .subject("id")
        .lessThan()
        .value(3n)
        .build();
      const missingNickname = new ZFilterUnaryBuilder()
        .subject("nickname")
        .isNull()
        .build();
      const firstAndLast = new ZFilterCollectionBuilder()
        .subject("name")
        .in()
        .values(["bulbasaur", "venusaur"])
        .build();

      it("should require every clause in an AND group", async () => {
        const filter = new ZFilterLogicBuilder()
          .and()
          .clauses([firstTwo, firstAndLast])
          .build();
        await shouldMatch([{ name: "bulbasaur" }], filter);
      });

      it("should match either clause in an OR group", async () => {
        const first = new ZFilterBinaryBuilder()
          .subject("id")
          .equal()
          .value(1n)
          .build();
        const filter = new ZFilterLogicBuilder()
          .or()
          .clauses([missingNickname, first])
          .build();
        await shouldMatch([{ name: "bulbasaur" }, { name: "ivysaur" }], filter);
      });

      it("should group nested OR clauses before applying AND", async () => {
        const group = new ZFilterLogicBuilder()
          .or()
          .clauses([firstAndLast, missingNickname])
          .build();
        const filter = new ZFilterLogicBuilder()
          .and()
          .clauses([group, firstTwo])
          .build();
        await shouldMatch([{ name: "bulbasaur" }, { name: "ivysaur" }], filter);
      });

      it("should match every row for an empty AND group", async () => {
        const filter = new ZFilterLogicBuilder().and().build();
        await shouldMatch(
          [{ name: "bulbasaur" }, { name: "ivysaur" }, { name: "venusaur" }],
          filter,
        );
      });

      it("should match no rows for an empty OR group", async () => {
        const filter = new ZFilterLogicBuilder().or().build();
        await shouldMatch([], filter);
      });
    });

    describe("Binary", () => {
      it("should restrict the results to only those matching on equals", async () => {
        const filter = new ZFilterBinaryBuilder()
          .subject("name")
          .equal()
          .value("ivysaur")
          .build();
        await shouldMatch([{ name: "ivysaur" }], filter);
      });

      it("should restrict the results to only those matching on not equals", async () => {
        const filter = new ZFilterBinaryBuilder()
          .subject("name")
          .notEqual()
          .value("bulbasaur")
          .build();
        await shouldMatch([{ name: "ivysaur" }, { name: "venusaur" }], filter);
      });

      it("should return rows with an id less than the given value", async () => {
        const filter = new ZFilterBinaryBuilder()
          .subject("id")
          .lessThan()
          .value(2n)
          .build();
        await shouldMatch([{ name: "bulbasaur" }], filter);
      });

      it("should return rows with an id less than or equal to the given value", async () => {
        const filter = new ZFilterBinaryBuilder()
          .subject("id")
          .lessThanEqualTo()
          .value(2n)
          .build();
        await shouldMatch([{ name: "bulbasaur" }, { name: "ivysaur" }], filter);
      });

      it("should return rows with an id greater than the given value", async () => {
        const filter = new ZFilterBinaryBuilder()
          .subject("id")
          .greaterThan()
          .value(2n)
          .build();
        await shouldMatch([{ name: "venusaur" }], filter);
      });

      it("should return rows with an id greater than or equal to the given value", async () => {
        const filter = new ZFilterBinaryBuilder()
          .subject("id")
          .greaterThanEqualTo()
          .value(2n)
          .build();
        await shouldMatch([{ name: "ivysaur" }, { name: "venusaur" }], filter);
      });

      it("should return names matching a LIKE pattern", async () => {
        const filter = new ZFilterBinaryBuilder()
          .subject("name")
          .like()
          .value("%ba%")
          .build();
        await shouldMatch([{ name: "bulbasaur" }], filter);
      });

      it("should return names starting with the given prefix", async () => {
        const filter = new ZFilterBinaryBuilder()
          .subject("name")
          .startsWith()
          .value("v")
          .build();
        await shouldMatch([{ name: "venusaur" }], filter);
      });

      it("should return names ending with the given suffix", async () => {
        // cspell:ignore ysaur

        const filter = new ZFilterBinaryBuilder()
          .subject("name")
          .endsWith()
          .value("ysaur")
          .build();
        await shouldMatch([{ name: "ivysaur" }], filter);
      });
    });

    describe("Unary", () => {
      it("should return rows with a null nickname", async () => {
        const filter = new ZFilterUnaryBuilder()
          .subject("nickname")
          .isNull()
          .build();
        await shouldMatch([{ name: "ivysaur" }], filter);
      });

      it("should include empty strings when filtering for non-null nicknames", async () => {
        const filter = new ZFilterUnaryBuilder()
          .subject("nickname")
          .isNotNull()
          .build();
        await shouldMatch(
          [{ name: "bulbasaur" }, { name: "venusaur" }],
          filter,
        );
      });
    });

    describe("Collection", () => {
      const inEmpty = new ZFilterCollectionBuilder()
        .subject("id")
        .in()
        .values([])
        .build();
      const notInEmpty = new ZFilterCollectionBuilder()
        .subject("id")
        .notIn()
        .values([])
        .build();

      it("should match no rows for IN with an empty list", async () => {
        await shouldMatch([], inEmpty);
      });

      it("should match every row for NOT IN with an empty list", async () => {
        await shouldMatch(
          [{ name: "bulbasaur" }, { name: "ivysaur" }, { name: "venusaur" }],
          notInEmpty,
        );
      });

      it("should preserve surrounding conditions for nested empty lists", async () => {
        const missingNickname = new ZFilterUnaryBuilder()
          .subject("nickname")
          .isNull()
          .build();
        const group = new ZFilterLogicBuilder()
          .or()
          .clauses([inEmpty, missingNickname])
          .build();
        const filter = new ZFilterLogicBuilder()
          .and()
          .clauses([notInEmpty, group])
          .build();
        await shouldMatch([{ name: "ivysaur" }], filter);
      });

      it("should return rows whose names are in the collection", async () => {
        const filter = new ZFilterCollectionBuilder()
          .subject("name")
          .in()
          .values(["bulbasaur", "venusaur"])
          .build();
        await shouldMatch(
          [{ name: "bulbasaur" }, { name: "venusaur" }],
          filter,
        );
      });

      it("should return rows whose names are not in the collection", async () => {
        const filter = new ZFilterCollectionBuilder()
          .subject("name")
          .notIn()
          .values(["bulbasaur", "venusaur"])
          .build();
        await shouldMatch([{ name: "ivysaur" }], filter);
      });
    });
  });

  describe("Sort", () => {
    it("should clear all ordering while retaining pagination", async () => {
      // Arrange.
      const target = await createTestTarget();
      const query = target
        .dialect<IZSchemaPokedex>()
        .from("pokemon")
        .select("id")
        .page(2, 1);
      const byName = new ZSortBuilder().ascending("name").build();

      // Act.
      const actual = query.sort(byName).sort(byId).sort().compile();

      // Assert.
      expect(actual).toEqual(query.compile());
    });

    it("should break ties in ascending name order by descending id", async () => {
      // Arrange.
      const target = await createTestTarget();
      const dialect = target.dialect<IZSchemaPokedex>();
      const insert = dialect
        .insert("pokemon")
        .values({ id: 4n, name: "bulbasaur" })
        .compile();
      await target.run(await target.sql(insert.sql), insert.parameters);
      const sort = new ZSortBuilder()
        .descending("") // should be ignored
        .ascending("name")
        .descending("id")
        .build();

      // Act.
      const { sql, parameters } = dialect
        .from("pokemon")
        .select("id")
        .sort(sort)
        .compile();
      const actual = await target.query(await target.sql(sql), parameters);

      // Assert.
      expect(actual).toEqual([{ id: 4n }, { id: 1n }, { id: 2n }, { id: 3n }]);
    });
  });

  describe("Pagination", () => {
    it.each([
      { page: undefined, size: 2, ids: [1n, 2n] },
      { page: 2, size: undefined, ids: [] },
      { page: undefined, size: undefined, ids: [1n, 2n, 3n] },
      { page: 2, size: 1n, ids: [2n] },
      { page: 2, size: 2, ids: [3n] },
      { page: 0, size: 2, ids: [1n, 2n] },
      { page: -1n, size: 1, ids: [1n] },
      { page: 2n, size: 2n, ids: [3n] },
      { page: 1, size: 0, ids: [] },
      { page: Infinity, size: 0n, ids: [] },
      { page: 2, size: -1, ids: [] },
      { page: 2, size: Infinity, ids: [] },
      { page: 2, size: NaN, ids: [] },
    ])(
      "should return $ids for page $page of size $size",
      async ({ page, size, ids }) => {
        // Arrange.
        const target = await createTestTarget();
        const query = target
          .dialect<IZSchemaPokedex>()
          .from("pokemon")
          .select("*")
          .sort(byId);

        // Act.
        const { sql, parameters } = query.page(page, size).compile();
        const actual = await target.query(await target.sql(sql), parameters);

        // Assert.
        expect(actual.map((row) => row.id)).toEqual(ids);
      },
    );

    it.each([undefined, -1n, Infinity, -Infinity, NaN])(
      "should clear pagination on the first page with size %s",
      async (size) => {
        // Arrange.
        const target = await createTestTarget();
        const query = target
          .dialect<IZSchemaPokedex>()
          .from("pokemon")
          .select("name")
          .sort(byId)
          .page(3, 1);

        // Act.
        const { sql, parameters } = query.page(1, size).compile();
        const actual = await target.query(await target.sql(sql), parameters);

        // Assert.
        expect(sql).not.toMatch(/\b(limit|offset)\b/i);
        expect(actual).toEqual([
          { name: "bulbasaur" },
          { name: "ivysaur" },
          { name: "venusaur" },
        ]);
      },
    );
  });
}
