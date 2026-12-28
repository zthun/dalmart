# PostgreSQL Database

Use `ZDatabasePostgres` to run SQL against a PostgreSQL server through the `pg`
driver. The adapter opens a connection pool, prepares statements, executes
scripts, and binds positional parameters to reads and writes.

PostgreSQL only supports positional parameters supplied as an array. Named
parameters are not supported: `query` and `run` reject them with an error until
named parameters are removed from the interface entirely.

## Exports

| Export                                         | Kind  | Description                                                     |
| ---------------------------------------------- | ----- | --------------------------------------------------------------- |
| [`ZDatabasePostgres`](./database-postgres.mts) | Class | PostgreSQL connection pool implementing `IZDatabaseRelational`. |

## Behavior

The constructor accepts `IZDatabaseOptions`: set `url` to a PostgreSQL
connection string, and use `database` and `timeout` to configure the pool. An
optional second argument replaces the pool with an existing one; unit tests use
this to run against an embedded PGlite database.

PostgreSQL has no client-side prepare step, so the statement handle is the SQL
text itself. `query` returns the result rows and `run` returns the affected row
count, reporting `0` for `SELECT` statements. `exec` runs a script from a
readable stream. `migrator` builds a Postgrator migration for the adapter. Call
`close` to end the pool when finished.

The shared relational tests in `@zthun/dalmart-test` run against this adapter
through PGlite in unit tests.
