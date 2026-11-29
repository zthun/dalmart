# Web Storage

Store JSON-encoded values in a `Storage` object such as `localStorage` or
`sessionStorage`. A read with a non-null fallback saves that value when the key
is missing. Calling `delete()` without a key clears the entire supplied storage
area.

## Exports

| Export                                       | Kind  | Description                                             |
| -------------------------------------------- | ----- | ------------------------------------------------------- |
| [`ZDatabaseStorage`](./database-storage.mts) | Class | Implements key-value operations using a Storage object. |
