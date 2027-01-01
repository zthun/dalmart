# Dalmart SQLite

Use SQLite in Node.js to store relational data in a local file or run tests
against a private in-memory database. The adapter uses `better-sqlite3` and
includes Postgrator for versioned schema migrations.

## Installation

`better-sqlite3` requires native bindings. If a prebuilt binary is unavailable
for your platform and Node.js version, installation requires a native build
toolchain.

```sh
npm install @zthun/dalmart-sqlite
# Or use Yarn
yarn add @zthun/dalmart-sqlite
```

## Read and Write Rows

Omit `url` for an in-memory database. To persist data, open a file with
`new ZDatabaseSqlite({ url: "pokemon.db", timeout: 5000 })`. The timeout is how
long SQLite waits for a lock, in milliseconds.

```ts
import { Readable } from "node:stream";

import { ZDatabaseSqlite } from "@zthun/dalmart-sqlite";

const db = new ZDatabaseSqlite();
try {
  const schema =
    "CREATE TABLE pokemon (id INTEGER PRIMARY KEY, name TEXT NOT NULL)";
  await db.exec(Readable.from(schema));

  const insert = await db.sql("INSERT INTO pokemon (id, name) VALUES (?, ?)");
  const changes = await db.run(insert, [1, "bulbasaur"]);

  const select = await db.sql("SELECT name FROM pokemon WHERE id = ?");
  const rows = await db.query<{ name: string }>(select, [1]);
  console.log(changes, rows[0]?.name); // 1, "bulbasaur"
} finally {
  await db.close();
}
```

`sql` prepares a reusable `ZSqlStatement`. Bind values when calling `run` for
the affected row count or `query` for an array of rows. SQLite executes
statements synchronously. The methods return promises that reject on errors.

Unlike the driver default, integer results are always returned as `bigint`. Row
fields therefore keep a deterministic type, and integers outside the JavaScript
safe range are never silently rounded.

### Compile a Select

With the `pokemon` table above, use the
[SQL builder](../dalmart-db/src/sql/README.md) to select a column from the first
page. Run this before closing `db`.

```ts
type Schema = { pokemon: { id: bigint; name: string } };
const { sql, parameters } = db
  .dialect<Schema>()
  .from("pokemon")
  .select("name")
  .page(1, 1)
  .compile();
const result = await db.query<{ name: string }>(await db.sql(sql), parameters);
```

To get the total across all pages, use a separate
[count query](../dalmart-db/README.md#count-matching-rows) with the same filter.
SQLite returns the count as a `bigint`.

### Updating Existing Calls

- Import `ZSqlStatement` from `@zthun/dalmart-db` if you need an explicit
  statement type. If you previously called driver methods directly on the
  statement, use `statement.handle` for those calls.
- Replace `db.transact(text, params)` with `db.run(await db.sql(text), params)`.
- Pass `await db.sql(text)` instead of SQL text as the first argument to
  `query`.
- Pass `Readable.from(script)` or a file stream to `exec`.
- Replace named placeholders with `?` and pass values as an array in placeholder
  order.

Each `run` executes one statement. See
[SQLite Database](./src/database-sqlite/README.md) for statement reuse, explicit
transactions, rollback, and scripts.

## Migrate a Database

Create two files in `migrations/` with the same numeric version:

```sql
-- migrations/1.do.create-pokemon.sql
CREATE TABLE pokemon (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
```

```sql
-- migrations/1.undo.create-pokemon.sql
DROP TABLE pokemon;
```

Pass a glob that matches both files. Relative patterns resolve from the process
working directory.

```ts
import { ZDatabaseSqlite } from "@zthun/dalmart-sqlite";

const db = new ZDatabaseSqlite({ url: "pokemon.db" });
try {
  const schema = db.migrator("migrations/*.sql");
  await schema.migrate();
  console.log(await schema.version()); // 1n
} finally {
  await db.close();
}
```

`migrate()` targets the latest version. Use `migrate("1")` to target version 1
or `migrate("0")` to undo all migrations with matching undo scripts. In this
example, targeting zero drops `pokemon` and its data.
