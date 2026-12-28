# Dalmart Test

This private package collects reusable test suites that validate Dalmart
database adapters. Run the suites inside each adapter package so every
implementation proves it honors the shared contracts before release.

The relational suite prepares the
[creation script](./__test/migrations/20261219001.do.create-database.sql) schema
and seed data for each test.

## Installation

The package is private to the Dalmart monorepo. Install it as a development
dependency of an adapter package:

```sh
yarn workspace @zthun/dalmart-postgres add --dev @zthun/dalmart-test
```

## Features

- [Relational database tests](./src/database-relational/README.md)
- [Database migration tests](./src/database-migration/README.md)

## Usage

Wrap the suite in a `describe` block that names the adapter. Pass a factory that
creates one database under test per test. The suite prepares the schema and seed
data, then calls `close` when the target provides one.

```ts
import { ZDatabaseRelationalTest } from "@zthun/dalmart-test";
import { describe } from "vitest";

describe("Sqlite", () => {
  ZDatabaseRelationalTest({ createTestTarget: () => new ZDatabaseSqlite() });
});
```
