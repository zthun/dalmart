# Dalmart Memory

Use this package to create Dalmart clients backed by test databases in Node.js.

`ZDatabaseServerDocument` starts a temporary MongoDB process through
`mongodb-memory-server` and returns a `ZDatabaseMongo` client. It needs an
available MongoDB binary for the host platform. Its dependency can download the
binary when needed.

`ZDatabaseServerMemory` implements the browser `Storage` interface in memory and
returns a `ZDatabaseStorage` client. Its data survives calls to `stop()`. Use
`database.delete()` or `server.clear()` to reset the store.

## Installation

```sh
npm install --save-dev @zthun/dalmart-memory @zthun/dalmart-db vitest
# Or use Yarn
yarn add --dev @zthun/dalmart-memory @zthun/dalmart-db vitest
```

## Features

- [Test database servers](./src/database-server/README.md)

## Usage

```ts
import type { IZDatabaseMemory, IZDatabaseDocument } from "@zthun/dalmart-db";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { IZDatabaseServer } from "@zthun/dalmart-memory";
import {
  ZDatabaseServerDocument,
  ZDatabaseServerMemory,
} from "@zthun/dalmart-memory";

describe("In-Memory Database", () => {
  describe("Document", () => {
    let server: IZDatabaseServer<IZDatabaseDocument>;
    let database: IZDatabaseDocument;

    beforeAll(async () => {
      server = new ZDatabaseServerDocument();
      database = await server.start();
    });

    afterAll(async () => {
      await server.stop();
    });

    it("inserts a document", async () => {
      await database.create("notes", [{ title: "First note" }]);
      expect(await database.count("notes")).toBe(1);
    });
  });

  describe("Memory", () => {
    let server: IZDatabaseServer<IZDatabaseMemory>;
    let database: IZDatabaseMemory;

    beforeAll(async () => {
      server = new ZDatabaseServerMemory();
      database = await server.start();
    });

    afterAll(async () => {
      await database.delete();
      await server.stop();
    });

    it("stores a value by key", async () => {
      await database.upsert("theme", "dark");
      expect(await database.read<string>("theme")).toBe("dark");
    });
  });
});
```
