# Dalmart Mongo

This package implements the Dalmart document database interface for MongoDB. It
supports bulk inserts, filtered updates and deletes, counts, sorting, and
pagination within a named collection. Run it in Node.js with access to a MongoDB
server. The `timeout` option sets the server selection timeout in milliseconds.

## Installation

```sh
npm install @zthun/dalmart-mongo @zthun/dalmart-db
# Or use Yarn
yarn add @zthun/dalmart-mongo @zthun/dalmart-db
```

## Features

- [MongoDB document database](./src/database-mongo/README.md)
- [MongoDB query conversion](./src/convert/README.md) used by the adapter

## Usage

```ts
import type { IZDatabaseDocument } from "@zthun/dalmart-db";
import { ZDatabaseOptionsBuilder } from "@zthun/dalmart-db";
import { ZDatabaseMongo } from "@zthun/dalmart-mongo";

const options = new ZDatabaseOptionsBuilder()
  .url("mongodb://localhost:27017")
  .database("pokemon")
  .timeout(45000)
  .build();
const database: IZDatabaseDocument = new ZDatabaseMongo(options);

await database.create("pokemon", [{ name: "Bulbasaur" }]);
const count = await database.count("pokemon");
```
