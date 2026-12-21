# Database Interfaces

Use `IZDatabaseRelational<TStatement>` for SQL. Call `await db.sql(text)` to
prepare a statement of the adapter's `TStatement` type. Pass it to `query<T>`
for an array of rows or `run` for the affected row count. Bind values by
position or name when executing the statement. The row type `T` describes the
expected result without validating it at runtime.

For scripts, pass a Node.js readable stream to `exec`. It returns no rows. Use
`IZDatabaseMigration` to select a schema version independently of the code that
reads and writes rows.

Use the document interface to insert batches, read pages, count matches, and
update or delete matching documents in named collections. Reads and counts can
take a collection descriptor when the backend supports joins.

Use the key-value interface to look up, upsert, and delete values by key. Reads
accept an optional fallback whose persistence depends on the backend. Calling
`delete()` without a key clears the underlying store.

## Exports

| Export                                                                     | Kind       | Description                                                    |
| -------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------- |
| [`IZDatabaseDocument`](./database-document.mts)                            | Interface  | Defines bulk document operations.                              |
| [`IZDatabaseDocumentCollection`](./database-document-collection.mts)       | Interface  | Describes a collection and its left outer joins.               |
| [`ZDatabaseDocumentCollectionBuilder`](./database-document-collection.mts) | Class      | Builds collection descriptors for backends that support joins. |
| [`IZDatabaseMemory`](./database-memory.mts)                                | Interface  | Defines key-value operations.                                  |
| [`IZDatabaseMigration`](./database-migration.mts)                          | Interface  | Moves a schema to a target version.                            |
| [`IZDatabaseRelational`](./database-relational.mts)                        | Interface  | Runs SQL scripts, queries, and writes.                         |
| [`ZDatabaseRow`](./database-relational.mts)                                | Type alias | Maps result column names to values.                            |
| [`ZDatabaseParameter`](./database-relational.mts)                          | Type alias | A string, number, bigint, binary view, or `null`.              |
| [`ZDatabaseParameters`](./database-relational.mts)                         | Type alias | An array of positional values or an object of named values.    |
