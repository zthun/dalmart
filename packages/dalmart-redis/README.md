# Dalmart Redis

This package implements the Dalmart key-value database interface for Redis. Run
it in Node.js with access to a Redis server. Set `url` to the Redis connection
URL. The adapter serializes values as JSON and uses the database selected by
that connection.

## Installation

```sh
npm install @zthun/dalmart-redis @zthun/dalmart-db
# Or use Yarn
yarn add @zthun/dalmart-redis @zthun/dalmart-db
```

## Features

- [Redis key-value database](./src/database-redis/README.md)

## Usage

```ts
import type { IZDatabaseMemory } from "@zthun/dalmart-db";
import { ZDatabaseOptionsBuilder } from "@zthun/dalmart-db";
import { ZDatabaseRedis } from "@zthun/dalmart-redis";

const options = new ZDatabaseOptionsBuilder()
  .url("redis://localhost:6379")
  .build();
const database: IZDatabaseMemory = new ZDatabaseRedis(options);

await database.upsert("theme", "dark");
const theme = await database.read<string>("theme");
```
