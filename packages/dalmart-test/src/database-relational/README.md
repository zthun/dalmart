# Relational Database Tests

Use `ZDatabaseRelationalTest` to validate an `IZDatabaseRelational` adapter
against the shared contract for preparing statements, executing scripts, reading
rows, and writing rows.

## Exports

| Export                                                        | Kind      | Description                                            |
| ------------------------------------------------------------- | --------- | ------------------------------------------------------ |
| [`ZDatabaseRelationalTest`](./database-relational.mts)        | Function  | Registers the shared relational tests for one adapter. |
| [`ZDatabaseRelationalTestOptions`](./database-relational.mts) | Interface | The factory that creates the database under test.      |

## Behavior

Each test creates a fresh database through the factory, executes the
[creation script](../../__test/migrations/20261219001.do.create-database.sql),
and inserts three `pokemon` rows before the test runs. The suite calls `close`
when the test finishes when the target provides one.

The suite covers:

- **Sql:** rejects when a statement cannot be prepared.
- **Exec:** rejects when a script fails.
- **Query:** reads seeded rows, binds positional and named parameters, escapes
  values, returns an empty list for non-read statements, and keeps integers
  outside the safe range as `bigint`.
- **Run:** reports affected rows, returns `0` for reads, rejects conflicts, and
  rejects named bindings that include a `:` prefix.

## Unimplemented Adapters

When an operation throws `Error("Not yet implemented")`, the test skips itself
instead of failing. An adapter stub therefore reports skips for the whole suite
until its operations are implemented, at which point the same tests run without
changes.
