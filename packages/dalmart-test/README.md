# Dalmart Test

This private package provides a shared Vitest suite for SQLite and PostgreSQL
adapters. It checks statement preparation, scripts, parameter binding, row
counts, integer precision, and forward and backward migrations. It also runs
compiled queries against each adapter to check joins, aggregate counts, filters,
sorting, and pagination.

## Installation

The package is private to the Dalmart monorepo and requires Vitest 5 as a peer
dependency. Install it as a development dependency of an adapter package:

```sh
yarn workspace @zthun/dalmart-postgres add --dev '@zthun/dalmart-test@workspace:^'
```

## Features

- [Relational database tests](./src/database-relational/README.md)

## Run the Checks

From the repository root, run `yarn check` for the
[compile-only SQL cases](./__test/sql-types.mts). These verify that the builder
rejects unknown or ambiguous columns, including inside `ZSql.count`. Run the
shared suite against both adapters with:

```sh
yarn vitest run packages/dalmart-sqlite packages/dalmart-postgres
```

## Usage

Wrap the suite in a `describe` block that names the adapter. Pass a factory that
creates an isolated database for each test. The suite applies the
[fixture migrations](./__test/migrations/), seeds the database, and calls
`close` at teardown. Migration tests undo the schema, so use a disposable
database.

```ts
import { ZDatabaseSqlite } from "@zthun/dalmart-sqlite";
import { ZDatabaseRelationalTest } from "@zthun/dalmart-test";
import { describe } from "vitest";

describe("Sqlite", () => {
  ZDatabaseRelationalTest({ createTestTarget: () => new ZDatabaseSqlite() });
});
```
