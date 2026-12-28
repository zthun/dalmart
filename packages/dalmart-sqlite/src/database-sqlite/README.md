# SQLite Database

Use `ZDatabaseSqlite` to run SQL against a file or a private in-memory database.
Pass the same connection to `ZDatabaseSqliteMigrate` to manage its schema.

## Exports

| Export                                                    | Kind       | Description                                                                            |
| --------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------- |
| [`ZDatabaseSqlite`](./database-sqlite.mts)                | Class      | Opens a SQLite connection, executes scripts, and binds parameters to reads and writes. |
| [`ZDatabaseSqliteMigrate`](./database-sqlite-migrate.mts) | Class      | Applies or undoes versioned scripts with Postgrator.                                   |
| [`ZSqliteHandle`](./database-sqlite.mts)                  | Type alias | The `better-sqlite3` statement wrapped by a prepared statement.                        |

## Statements and Transactions

`await db.sql(text)` returns a `ZSqlStatement<ZSqliteHandle>`. Pass the whole
statement to `query` or `run` and reuse it on the same open connection.

Pass an array for `?` placeholders or an object for named placeholders such as
`:id` each time you call `query` or `run`. Bind values only; table and column
names belong in the SQL. Named binding keys are the bare parameter name, such as
`id`, and never include the `:` prefix. A prefixed key such as `:id` does not
bind, so `query` and `run` reject it instead of reporting a missing parameter.

`sql` rejects if SQLite cannot prepare the statement, for example if a table is
missing. `query` and `run` reject on binding or execution errors, such as a
duplicate primary key.

Integer results are always returned as `bigint` because safe integer reads are
enabled on the connection. Row fields keep a deterministic type, and integers
outside the JavaScript safe range never lose precision to a rounded number.
Values bound as `bigint` follow the same rule when read back.

SQLite normally commits each successful write outside an explicit transaction. A
later failure does not undo those writes. To group writes, use the same
connection for the entire transaction and keep unrelated operations off it until
it finishes.

```ts
const insert = await db.sql("INSERT INTO pokemon (id, name) VALUES (?, ?)");
await db.run(await db.sql("BEGIN"));
try {
  await db.run(insert, [1, "bulbasaur"]);
  await db.run(insert, [2, "ivysaur"]);
  await db.run(await db.sql("COMMIT"));
} catch (error) {
  await db.run(await db.sql("ROLLBACK"));
  throw error;
}
```

## SQL Scripts

Pass a readable stream to `exec` to run multiple statements without binding
parameters or returning rows. SQLite's adapter reads the entire stream into
memory before executing the script. The promise rejects if reading or execution
fails.

```ts
import { createReadStream } from "node:fs";

await db.exec(createReadStream("schema.sql"));
```

## Schema Versions

Give each migration a numeric version and matching `do` and `undo` scripts. See
the
[creation script](../../__test/migrations/20261219001.do.create-database.sql)
and [undo script](../../__test/migrations/20261219001.undo.create-database.sql).
Postgrator records applied versions in `__dalmart_migrations`. When targeting an
earlier version, it runs the available undo scripts above that version in
descending order. `migrate("0")` leaves the tracking table in place.
