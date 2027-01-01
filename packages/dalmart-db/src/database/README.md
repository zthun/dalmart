# Database Interfaces

Use `IZDatabaseRelational` for SQL. Supply SQL text directly or use
[`db.dialect<Schema>()`](../sql/README.md) to compile a SELECT or INSERT with
the driver's placeholders. Call `await db.sql(text)` to prepare a
`ZSqlStatement`. On the same connection, pass the statement to `query<T>` for an
array of rows or `run` for the affected row count. Bind values with a positional
array (`?` in SQLite, `$1`, `$2`, … in PostgreSQL). The row type `T` describes
the expected result without validating it at runtime.

Use `query<{ count: bigint }>` to read a
[SQL count](../sql/README.md#count-rows-and-non-null-values). The `number`
returned by `run` reports affected rows for writes.

Both `IZDatabaseRelational` and `ZSqlStatement` default `THandle` to `unknown`.
Specify a handle type only if you need to use the driver's API through
`statement.handle`.

For scripts, pass a Node.js readable stream to `exec`. It returns no rows. Use
[`migrator`](../migration/README.md) to manage schema versions.

Use the document interface to insert batches, read pages, count matches, and
update or delete matching documents in named collections. Pass the collection
name as a string. Omitting the filter updates or deletes the entire collection.

Use the key-value interface to look up, upsert, and delete values by key. Reads
accept an optional fallback whose persistence depends on the backend. Calling
`delete()` without a key clears the underlying store.

## Exports

| Export                                              | Kind       | Description                                    |
| --------------------------------------------------- | ---------- | ---------------------------------------------- |
| [`IZDatabaseDocument`](./database-document.mts)     | Interface  | Defines bulk document operations.              |
| [`IZDatabaseMemory`](./database-memory.mts)         | Interface  | Defines key-value operations.                  |
| [`IZDatabaseRelational`](./database-relational.mts) | Interface  | Runs SQL scripts, queries, and writes.         |
| [`ZSqlStatement`](./database-relational.mts)        | Interface  | Wraps the adapter's prepared statement handle. |
| [`ZDatabaseRow`](./database-relational.mts)         | Type alias | Maps result column names to values.            |
| [`ZDatabaseParameters`](./database-relational.mts)  | Type alias | A readonly array of positional values.         |
