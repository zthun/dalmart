# Dalmart File System

This package implements Dalmart databases using JSON files on the file system.
Use it in Node.js for small datasets with access to a writable directory.

`ZDatabaseJsonFile` stores key-value pairs in a single JSON file.
`ZDatabaseJsonFolder` stores documents in collection subfolders, with one JSON
file per document named after its `_id`. Pass a string collection name for reads
and counts. Reads support filtering, sorting, and pagination.

Set the `url` option to a file system path for either implementation.

## Installation

```sh
npm install @zthun/dalmart-fs @zthun/dalmart-db
# Or use Yarn
yarn add @zthun/dalmart-fs @zthun/dalmart-db
```

## Features

- [JSON file database](./src/database-json-file/README.md)
- [JSON folder database](./src/database-json-folder/README.md)
- [JSON file utilities](./src/json-util/README.md) used by both adapters

## Usage

```ts
import type { IZDatabaseDocument, IZDatabaseMemory } from "@zthun/dalmart-db";
import { ZDatabaseOptionsBuilder } from "@zthun/dalmart-db";
import { ZDatabaseJsonFile, ZDatabaseJsonFolder } from "@zthun/dalmart-fs";

const fileOptions = new ZDatabaseOptionsBuilder()
  .url("./data/preferences.json")
  .build();
const memory: IZDatabaseMemory = new ZDatabaseJsonFile(fileOptions);
await memory.upsert("theme", "dark");

const folderOptions = new ZDatabaseOptionsBuilder()
  .url("./data/documents")
  .build();
const document: IZDatabaseDocument = new ZDatabaseJsonFolder(folderOptions);
await document.create("notes", [{ title: "First note" }]);
```
