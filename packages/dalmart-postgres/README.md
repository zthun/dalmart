# PostgreSQL Database

`ZDatabasePostgres` is a PostgreSQL adapter backed by the `pg` driver. It
implements the `IZDatabaseRelational` contract from `@zthun/dalmart-db`: it
opens a connection pool, prepares statements, executes scripts, runs schema
migrations through Postgrator, and binds positional parameters.

Use Node.js with access to a PostgreSQL database. Pass values for `$1`, `$2`,
and subsequent placeholders as an array. Integer columns return as `bigint`.

The shared tests start a temporary PostgreSQL server for each test using
`postgres-memory-server`.

## Installation

```sh
npm install @zthun/dalmart-postgres
# Or use Yarn
yarn add @zthun/dalmart-postgres
```

## Features

- [PostgreSQL Database](./src/database-postgres/README.md)

## Usage

```ts
import { ZDatabasePostgres } from "@zthun/dalmart-postgres";

const db = new ZDatabasePostgres({
  url: "postgres://localhost/dalmart",
  database: "dalmart",
});
try {
  const sql = await db.sql("SELECT $1::bigint AS id, $2::text AS name");
  const rows = await db.query<{ id: bigint; name: string }>(sql, [
    1n,
    "bulbasaur",
  ]);
  console.log(rows[0]); // { id: 1n, name: "bulbasaur" }
} finally {
  await db.close();
}
```

To generate numbered placeholders for an existing `pokemon` table, use the
[SQL builder](../dalmart-db/src/sql/README.md) before closing the pool:

```ts
type Schema = { pokemon: { id: bigint; name: string } };
const insert = db
  .dialect<Schema>()
  .insert("pokemon")
  .values({ id: 1n, name: "bulbasaur" })
  .compile();
const inserted = await db.run(await db.sql(insert.sql), insert.parameters);
```

`inserted` is the number of rows affected by this write. To count all rows in
the table, use [a count query](../dalmart-db/README.md#count-matching-rows). The
adapter returns the SQL count as a `bigint`.

For [schema migrations](../dalmart-db/src/migration/README.md), pass a glob to
`db.migrator("migrations/*.sql")` and call `await migrator.migrate()` on the
returned object before running queries that depend on the schema.
