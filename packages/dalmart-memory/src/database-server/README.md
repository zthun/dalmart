# Test Database Servers

Start a temporary MongoDB process for document tests or use an in-memory
`Storage` object for key-value tests. Stop the MongoDB server after its tests.
Clients from the same key-value server share the same data. Call
`server.clear()` or `await database.delete()` to reset that data.

## Exports

| Export                                                      | Kind      | Description                                                        |
| ----------------------------------------------------------- | --------- | ------------------------------------------------------------------ |
| [`IZDatabaseServer`](./database-server.mts)                 | Interface | Defines the lifecycle of a test database server.                   |
| [`ZDatabaseServerDocument`](./database-server-document.mts) | Class     | Starts a temporary MongoDB process and provides a MongoDB adapter. |
| [`ZDatabaseServerMemory`](./database-server-memory.mts)     | Class     | Implements in-memory Storage and provides key-value clients.       |
