# Relational Database Tests

Use `ZDatabaseRelationalTest` to validate an `IZDatabaseRelational` adapter
against the shared contract for preparing statements, executing scripts, reading
rows, writing rows, and migrating schemas.

## Exports

| Export                                                        | Kind      | Description                                            |
| ------------------------------------------------------------- | --------- | ------------------------------------------------------ |
| [`ZDatabaseRelationalTest`](./database-relational.mts)        | Function  | Registers the shared relational tests for one adapter. |
| [`ZDatabaseRelationalTestOptions`](./database-relational.mts) | Interface | The factory that creates the database under test.      |

## Behavior

Each test creates a fresh database through the factory, applies the
[fixture migrations](../../__test/migrations/), and inserts three `pokemon`
rows. The suite calls `close` at teardown. Kysely compiles PostgreSQL queries
for `driver === "pg"` and SQLite queries otherwise.

The suite covers:

- **Sql:** rejects when a statement cannot be prepared.
- **Exec:** rejects when a script fails.
- **Query:** reads seeded rows, binds positional parameters, escapes values,
  returns an empty list for non-read statements, and keeps integers outside the
  safe range as `bigint`.
- **Run:** reports affected rows, returns `0` for reads, and rejects conflicts.
- **Migrate:** undoes migrations to version `0n` and reapplies them to reach
  version `20261228001n`.
