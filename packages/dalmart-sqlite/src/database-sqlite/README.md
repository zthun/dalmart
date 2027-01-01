# SQLite Database

Use `ZDatabaseSqlite` to run SQL against a file or a private in-memory database.
Call [`db.migrator(pattern)`](../../../dalmart-db/src/migration/README.md) to
manage the schema on that connection.

## Exports

| Export                                     | Kind       | Description                                                                            |
| ------------------------------------------ | ---------- | -------------------------------------------------------------------------------------- |
| [`ZDatabaseSqlite`](./database-sqlite.mts) | Class      | Opens a SQLite connection, executes scripts, and binds parameters to reads and writes. |
| [`ZSqliteHandle`](./database-sqlite.mts)   | Type alias | The `better-sqlite3` statement wrapped by a prepared statement.                        |

## Statements and Transactions

`await db.sql(text)` returns a `ZSqlStatement<ZSqliteHandle>`. Pass the whole
statement to `query` or `run` and reuse it on the same open connection.

Pass an array of values in `?` placeholder order each time you call `query` or
`run`. Bind values only; table and column names belong in the SQL. To generate
the placeholders, [compile a statement](../../../dalmart-db/src/sql/README.md)
with `db.dialect()` and bind the returned `parameters` array.

`sql` rejects if SQLite cannot prepare the statement, for example if a table is
missing. `query` and `run` reject on binding or execution errors, such as a
duplicate primary key.

Integer results are always returned as `bigint` because safe integer reads are
enabled on the connection. Row fields keep a deterministic type, and integers
outside the JavaScript safe range never lose precision to a rounded number.
Values bound as `bigint` follow the same rule when read back. This also applies
to
[SQL counts](../../../dalmart-db/src/sql/README.md#count-rows-and-non-null-values):
an empty table produces `0n` for `COUNT(*)`.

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
