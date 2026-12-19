# SQLite Database

Use `ZDatabaseSqlite` to run SQL against a file or a private in-memory database.
Pass the same connection to `ZDatabaseSqliteMigrate` to manage its schema.

## Exports

| Export                                                    | Kind  | Description                                                                            |
| --------------------------------------------------------- | ----- | -------------------------------------------------------------------------------------- |
| [`ZDatabaseSqlite`](./database-sqlite.mts)                | Class | Opens a SQLite connection, executes scripts, and binds parameters to reads and writes. |
| [`ZDatabaseSqliteMigrate`](./database-sqlite-migrate.mts) | Class | Applies or undoes versioned scripts with Postgrator.                                   |

## Statements and Transactions

`query` and `transact` prepare one statement per call. Pass an array for `?`
placeholders or an object for named placeholders such as `:id`. Bind values
only; table and column names belong in the SQL. `exec` accepts SQL text and runs
multiple statements without binding parameters or returning rows.

All three methods reject their promises on failure. SQLite normally commits each
successful write outside an explicit transaction. A later failure does not undo
those writes. To group writes, use the same connection for the entire
transaction and keep unrelated operations off it until it finishes.

```ts
await db.exec("BEGIN");
try {
  await db.transact("INSERT INTO pokemon (id, name) VALUES (?, ?)", [
    1,
    "bulbasaur",
  ]);
  await db.transact("INSERT INTO pokemon (id, name) VALUES (?, ?)", [
    2,
    "ivysaur",
  ]);
  await db.exec("COMMIT");
} catch (error) {
  await db.exec("ROLLBACK");
  throw error;
}
```

## Schema Versions

Give each migration a numeric version and matching `do` and `undo` scripts. See
the
[creation script](../../__test/migrations/20261219001.do.create-database.sql)
and [undo script](../../__test/migrations/20261219001.undo.create-database.sql).
Postgrator records applied versions in `__dalmart_migrations`. When targeting an
earlier version, it runs the available undo scripts above that version in
descending order. `migrate("0")` leaves the tracking table in place.
