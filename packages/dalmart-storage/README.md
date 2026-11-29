# Dalmart Storage

Use the Dalmart key-value interface with a browser's `localStorage` or
`sessionStorage`, or supply another object that implements `Storage`. The
adapter serializes values as JSON.

## Installation

```sh
npm install @zthun/dalmart-storage @zthun/dalmart-db
# Or use Yarn
yarn add @zthun/dalmart-storage @zthun/dalmart-db
```

## Features

- [Web Storage](./src/database-storage/README.md)

## Usage

```ts
import type { IZDatabaseMemory } from "@zthun/dalmart-db";
import { ZDatabaseStorage } from "@zthun/dalmart-storage";

const local: IZDatabaseMemory = new ZDatabaseStorage(localStorage);
const session: IZDatabaseMemory = new ZDatabaseStorage(sessionStorage);

await local.upsert("theme", "dark");
await session.upsert("current-tab", "settings");
```
