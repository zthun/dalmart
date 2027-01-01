# SQL Statements

Use `db.dialect<Schema>()` to build SELECT and INSERT statements for SQLite or
PostgreSQL. `Schema` maps table names to row types. TypeScript checks the names
and insert values you supply. The database still needs a matching schema.

## Exports

| Export                                  | Kind       | Description                                             |
| --------------------------------------- | ---------- | ------------------------------------------------------- |
| [`ZSql`](./sql.mts)                     | Constant   | Creates aliased sources, joined tables, and counts.     |
| [`IZSqlDialect`](./sql-dialect.mts)     | Interface  | Starts a SELECT with `from` or an INSERT with `insert`. |
| [`ZSqlFrom`](./sql-dialect.mts)         | Type alias | Describes the sources accepted by `from`.               |
| [`ZSqlScope`](./sql-dialect.mts)        | Type alias | Maps visible table names and aliases to row types.      |
| [`ZSqlValidateFrom`](./sql-dialect.mts) | Type alias | Checks join columns against the inferred scope.         |

## Join and Alias Tables

After aliasing a table, use its alias to qualify columns. A bare column name
works when it belongs to only one table. Here both tables have a `name`, so the
query qualifies both references and gives them distinct result labels.

```ts
import type { IZDatabaseRelational } from "@zthun/dalmart-db";
import { ZSql } from "@zthun/dalmart-db";

type Schema = {
  pokemon: { id: bigint; name: string; trainer_id: bigint };
  trainers: { id: bigint; name: string };
};

export async function listPartners(db: IZDatabaseRelational) {
  const tables = ZSql.table(ZSql.source("pokemon").as("p")).inner(
    ZSql.source("trainers").as("t"),
    "p.trainer_id",
    "t.id",
  );
  const { sql, parameters } = db
    .dialect<Schema>()
    .from(tables)
    .select([
      ZSql.source("p.name").as("pokemon"),
      ZSql.source("t.name").as("trainer"),
    ])
    .compile();

  return db.query<{ pokemon: string; trainer: string }>(
    await db.sql(sql),
    parameters,
  );
}
```

`inner`, `left`, `right`, and `full` compare two qualified columns for equality.
`cross` takes only a source and produces every pair of rows. Aliasing and
joining modify the source and table objects, so start with fresh objects when
building independent joins.

## Count Rows and Non-Null Values

Use `ZSql.count()` or `ZSql.count("*")` to count all matching rows. Use
`ZSql.count("nickname")` to count rows where `nickname` is not `NULL`. Empty
strings and duplicate values each contribute to the count.

The default result key is `count`. Give each count a different alias when
selecting several together:

```ts
import type { IZDatabaseRelational } from "@zthun/dalmart-db";
import { ZSql } from "@zthun/dalmart-db";
import type { IZFilter } from "@zthun/helpful-query";

type Schema = { pokemon: { id: bigint; nickname: string | null } };
type Counts = { total: bigint; named: bigint };

export async function countPokemon(
  db: IZDatabaseRelational,
  filter?: IZFilter,
) {
  const { sql, parameters } = db
    .dialect<Schema>()
    .from(ZSql.source("pokemon").as("p"))
    .filter(filter)
    .select([ZSql.count().as("total"), ZSql.count("p.nickname").as("named")])
    .compile();

  return db.query<Counts>(await db.sql(sql), parameters);
}
```

For nicknames `"Bud"`, `null`, and `""`, both SQLite and PostgreSQL return
`[{ total: 3n, named: 2n }]`. If the filter matches nothing, the query still
returns one row with both counts set to `0n`.

Counts apply **after joins and filters**. In a left join, `ZSql.count()`
includes unmatched left rows. Count a non-nullable key on the right to count
only matching pairs. A left row with two matches contributes twice to both
counts.

For a page and its total, reuse the filtered compiler. Start one selection with
`select(ZSql.count())` and another with `select("*")`, then sort and paginate
only the second. Pagination on the count query can skip its single result row.

## Select and Insert Rows

- Pass `"*"`, a column, an aggregate, or an array to `select`. Use `filter` and
  `sort` with criteria from `@zthun/helpful-query`. Call `filter()` to clear all
  filters or `sort()` to clear all ordering. Passing `undefined` has the same
  effect.
- For stable pages, sort by a unique key before calling `page(page, size)`. For
  example, `page(2, 10)` skips ten rows and returns up to ten more. Page numbers
  below one count as page one.
- Each `page` call replaces the previous pagination. A zero size returns no
  rows. A negative or non-finite size returns all matching rows on the first
  page and none on later pages. Omitted or `undefined` arguments default to page
  `1` and size `Infinity`. Use `page()` to clear pagination.
- Pass one row or an array to `insert(table).values(...)`. The input type allows
  nullable and optional fields to be omitted. Database defaults and constraints
  determine whether the insert succeeds.
- `compile()` returns SQL and positional parameters. Prepare the SQL with
  `db.sql`, then pass the parameters to `query` for reads or `run` for writes.
  See the [insert example](../../README.md#compile-an-insert).
