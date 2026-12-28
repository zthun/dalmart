# PostgreSQL Database

Use `ZDatabasePostgres` to run SQL against a PostgreSQL server through the `pg`
driver. The adapter is a stub: `sql`, `exec`, `query`, and `run` throw
`Error("Not yet implemented")` until the driver work lands.

## Exports

| Export                                         | Kind  | Description                                                     |
| ---------------------------------------------- | ----- | --------------------------------------------------------------- |
| [`ZDatabasePostgres`](./database-postgres.mts) | Class | Stub PostgreSQL connection implementing `IZDatabaseRelational`. |

## Behavior

The constructor accepts `IZDatabaseOptions` and stores them without opening a
connection. Every interface operation throws `Error("Not yet implemented")`. The
shared relational tests in `@zthun/dalmart-test` skip themselves on this error
and run the same tests once the operations are implemented.

Schema migrations are not implemented for this adapter yet.
