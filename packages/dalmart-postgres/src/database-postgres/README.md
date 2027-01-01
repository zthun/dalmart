# PostgreSQL Database

Use `ZDatabasePostgres` to run SQL against a PostgreSQL server through the `pg`
driver. The adapter opens a connection pool, prepares statements, executes
scripts, and binds positional parameters to reads and writes.

Use `$1`, `$2`, and so on for placeholders and pass an array of values to
`query` or `run`. The adapter reads `smallint`, `integer`, and `bigint` columns
as JavaScript `bigint` values. This includes PostgreSQL's `COUNT` result:
`SELECT COUNT(*) AS total FROM pokemon` returns a row with a `bigint` field
named `total`.

For generated statements,
[`db.dialect()`](../../../dalmart-db/src/sql/README.md) numbers the
placeholders. Pass the compiled `parameters` to `query` or `run` in the order
returned by the compiler.

## Exports

| Export                                         | Kind  | Description                                                     |
| ---------------------------------------------- | ----- | --------------------------------------------------------------- |
| [`ZDatabasePostgres`](./database-postgres.mts) | Class | PostgreSQL connection pool implementing `IZDatabaseRelational`. |

## Behavior

The constructor accepts `IZDatabaseOptions`: set `url` to a PostgreSQL
connection string, `database` to the database name, and `timeout` to the
connection timeout in milliseconds.

`sql` asks PostgreSQL to parse the statement without executing it, then releases
the client. The handle contains SQL text so any pooled connection can execute
it. `query` returns the result rows and `run` returns the affected row count,
reporting `0` for `SELECT` statements. `exec` runs a script from a readable
stream. Use [`migrator`](../../../dalmart-db/src/migration/README.md) for schema
changes. Call `await db.close()` to end the pool when finished.
