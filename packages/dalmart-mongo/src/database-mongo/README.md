# MongoDB Document Database

Run bulk inserts, reads, updates, deletes, and counts against a MongoDB
database. The adapter opens and closes a client for each operation. Set `url`
and `database` to choose the connection and database. Set `timeout` to configure
server selection in milliseconds.

Reads and counts accept a collection descriptor to apply left outer joins before
filtering. Reads also support sorting and pagination.

## Exports

| Export                                   | Kind  | Description                                     |
| ---------------------------------------- | ----- | ----------------------------------------------- |
| [`ZDatabaseMongo`](./database-mongo.mts) | Class | Implements document operations against MongoDB. |
