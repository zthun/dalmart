# Dalmart SQLite

Use SQLite in Node.js to store relational data in a local file or run tests
against a private in-memory database. The adapter uses `better-sqlite3` and
includes Postgrator for versioned schema migrations.

## Installation

`better-sqlite3` ships native bindings for the active Node.js version, so
install the package with a normal `npm install` or `yarn add`.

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

  const select = await db.sql("SELECT name FROM pokemon WHERE id = :id");
  const rows = await db.query<{ name: string }>(select, { id: 1 });
  console.log(changes, rows[0]?.name); // 1, "bulbasaur"
} finally {
  db.close();
}
```

`sql` prepares a reusable `ZSqlStatement`. Bind values when calling `run` for
the affected row count or `query` for an array of rows. SQLite executes
statements synchronously. The methods return promises that reject on errors.

Unlike the driver default, integer results are always returned as `bigint`. Row
fields therefore keep a deterministic type, and integers outside the JavaScript
safe range are never silently rounded.

### Updating Existing Calls

- Import `ZSqlStatement` from `@zthun/dalmart-db` if you need an explicit
  statement type. If you previously called driver methods directly on the
  statement, use `statement.handle` for those calls.
- Replace `db.transact(text, params)` with `db.run(await db.sql(text), params)`.
- Pass `await db.sql(text)` instead of SQL text as the first argument to
  `query`.
- Pass `Readable.from(script)` or a file stream to `exec`.
- Use bare names for named binding keys. A key that includes a `:` prefix, such
  as `{ ":id": 1 }`, rejects instead of binding. Write `{ id: 1 }`.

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
import { ZDatabaseSqlite, ZDatabaseSqliteMigrate } from "@zthun/dalmart-sqlite";

const db = new ZDatabaseSqlite({ url: "pokemon.db" });
try {
  const schema = new ZDatabaseSqliteMigrate("migrations/*.sql", db);
  await schema.migrate();
} finally {
  db.close();
}
```

`migrate()` targets the latest version. Use `migrate("1")` to target version 1
or `migrate("0")` to undo all migrations with matching undo scripts. In this
example, targeting zero drops `pokemon` and its data.
