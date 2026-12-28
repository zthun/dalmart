# Schema Migrations

Use `db.migrator("migrations/*.sql")` on an open SQLite or PostgreSQL adapter.
The adapter selects the Postgrator driver and runs scripts against its own
database. Relative globs start in the process working directory.

Give each change a numeric version. Pair `1.do.create.sql` with
`1.undo.create.sql` so Postgrator can apply and reverse the change. It tracks
applied versions in `__dalmart_migrations`.

```ts
import type { IZDatabaseRelational } from "@zthun/dalmart-db";

export async function upgrade(db: IZDatabaseRelational) {
  const schema = db.migrator("migrations/*.sql");
  await schema.migrate();
  return schema.version();
}
```

`migrate()` applies pending scripts. Pass a string such as `"1"` to move to a
specific version or `"0"` to undo all migrations. `version()` returns a
`bigint`, with `0n` indicating no applied migrations. The caller closes the
adapter. See the
[SQLite example](../../../dalmart-sqlite/README.md#migrate-a-database) for a
pair of SQL scripts.

## Exports

| Export                                                                | Kind      | Description                                                  |
| --------------------------------------------------------------------- | --------- | ------------------------------------------------------------ |
| [`IZDatabaseMigration`](./database-migration.mts)                     | Interface | Moves between schema versions and reads the current version. |
| [`IZPostgratorMigrationOptions`](./database-migration-postgrator.mts) | Interface | Specifies the driver, database name, and script glob.        |
| [`ZDatabaseMigrationPostgrator`](./database-migration-postgrator.mts) | Class     | Runs Postgrator through a relational adapter.                |
