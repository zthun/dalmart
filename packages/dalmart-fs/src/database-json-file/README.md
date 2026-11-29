# JSON File Database

Store a small set of key-value pairs in one JSON file. Set `url` to the file
path. The adapter loads the file on first use and rewrites it on updates and
deletes. Reads return the supplied fallback for missing keys and leave the file
unchanged. An omitted or empty key passed to `delete()` clears the store.

## Exports

| Export                                          | Kind  | Description                              |
| ----------------------------------------------- | ----- | ---------------------------------------- |
| [`ZDatabaseJsonFile`](./database-json-file.mts) | Class | Stores key-value pairs in one JSON file. |
