# PostgreSQL Database

`ZDatabasePostgres` is a stub adapter for PostgreSQL. It implements the
`IZDatabaseRelational` contract from `@zthun/dalmart-db`, but every operation
throws `Error("Not yet implemented")` until the `pg` driver work lands. The
package installs `pg` and `@types/pg` now so the implementation can build on
them later.

The shared relational tests in the private `@zthun/dalmart-test` package run
against this adapter. They skip themselves while the adapter reports
`Not yet implemented` and run without changes once the operations are
implemented. Migration support is intentionally left out for now.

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
// Every operation rejects with Error("Not yet implemented") for now.
```
