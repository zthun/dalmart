# PostgreSQL Database

`ZDatabasePostgres` is a PostgreSQL adapter backed by the `pg` driver. It
implements the `IZDatabaseRelational` contract from `@zthun/dalmart-db`: it
opens a connection pool, prepares statements, executes scripts, runs schema
migrations through Postgrator, and binds positional parameters.

PostgreSQL only supports positional parameters supplied as an array. `query` and
`run` reject named parameters with an error until named parameters are removed
from the interface entirely.

Unit tests run the adapter against an embedded PGlite database through the
node-postgres integration, so no PostgreSQL server is required to test it.

## Installation

```sh
npm install @zthun/dalmart-postgres
# Or use Yarn
yarn add @zthun/dalmart-postgres
```

## Features

- [PostgreSQL Database](./src/database-postgres/README.md)

## Usage

```ts
import { ZDatabasePostgres } from "@zthun/dalmart-postgres";

const db = new ZDatabasePostgres({ url: "postgres://localhost/dalmart" });

const sql = await db.sql("SELECT id, name FROM pokemon WHERE id = $1");
const rows = await db.query(sql, [1]);

db.close();
```
