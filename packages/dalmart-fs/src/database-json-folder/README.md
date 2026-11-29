# JSON Folder Database

Store document collections in subdirectories under the root path supplied in
`url`. The adapter writes each document to a file named after its `_id` and
generates a GUID for documents without one. Duplicate IDs cause inserts to
reject, and update templates must omit `_id`.

Use string collection names for reads and counts. Reads support filtering,
sorting, and pagination.

## Exports

| Export                                              | Kind  | Description                                |
| --------------------------------------------------- | ----- | ------------------------------------------ |
| [`ZDatabaseJsonFolder`](./database-json-folder.mts) | Class | Stores documents as individual JSON files. |
