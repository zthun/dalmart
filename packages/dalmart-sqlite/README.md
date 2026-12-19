# Dalmart SQLite

Use SQLite in Node.js to store relational data in a local file or run tests
against a private in-memory database. The adapter uses `node:sqlite` and
includes Postgrator for versioned schema migrations.

## Installation

Use Node.js 24 or later for built-in SQLite support with lock timeouts.

```sh
npm install @zthun/dalmart-sqlite
# Or use Yarn
yarn add @zthun/dalmart-sqlite
```

## Read and Write Rows

Omit `url` for an in-memory database. To persist data, open a file with
`new ZDatabaseSqlite({ url: "pokemon.db", timeout: 5000 })`. The timeout is how
long SQLite waits for a lock, in milliseconds.

```ts
import { ZDatabaseSqlite } from "@zthun/dalmart-sqlite";

const db = new ZDatabaseSqlite();
try {
  await db.exec(
    "CREATE TABLE pokemon (id INTEGER PRIMARY KEY, name TEXT NOT NULL)",
  );
  const changes = await db.transact(
    "INSERT INTO pokemon (id, name) VALUES (?, ?)",
    [1, "bulbasaur"],
  );
  const rows = await db.query<{ name: string }>(
    "SELECT name FROM pokemon WHERE id = :id",
    { id: 1 },
  );
  console.log(changes, rows[0]?.name); // 1, "bulbasaur"
} finally {
  db.close();
}
```

SQLite executes statements synchronously. The methods return promises that
reject on SQL errors. `transact` runs a single statement. See
[SQLite Database](./src/database-sqlite/README.md) for explicit transactions,
rollback, and parameter binding.

## Migrate a Database

Create two files in `migrations/` with the same numeric version:

```sql
-- migrations/1.do.create-pokemon.sql
CREATE TABLE pokemon (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
```

```sql
-- migrations/1.undo.create-pokemon.sql
DROP TABLE pokemon;
```

Pass a glob that matches both files. Relative patterns resolve from the process
working directory.

```ts
import { ZDatabaseSqlite, ZDatabaseSqliteMigrate } from "@zthun/dalmart-sqlite";

const db = new ZDatabaseSqlite({ url: "pokemon.db" });
try {
  const schema = new ZDatabaseSqliteMigrate("migrations/*.sql", db);
  await schema.migrate();
} finally {
  db.close();
}
```

`migrate()` targets the latest version. Use `migrate("1")` to target version 1
or `migrate("0")` to undo all migrations with matching undo scripts. In this
example, targeting zero drops `pokemon` and its data.
