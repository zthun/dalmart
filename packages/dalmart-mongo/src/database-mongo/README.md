# MongoDB Document Database

Run bulk inserts, reads, updates, deletes, and counts against a MongoDB
database. The adapter opens and closes a client for each operation. Set `url`
and `database` to choose the connection and database. Set `timeout` to configure
server selection in milliseconds.

Pass a collection name to each operation. `count` accepts a filter directly;
`read` accepts a request with a filter, sort order, and one-based page and page
size. `update` returns the number of documents actually modified.

## Exports

| Export                                   | Kind  | Description                                     |
| ---------------------------------------- | ----- | ----------------------------------------------- |
| [`ZDatabaseMongo`](./database-mongo.mts) | Class | Implements document operations against MongoDB. |
