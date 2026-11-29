# Database Interfaces

Use the document interface to insert batches, read pages, count matches, and
update or delete matching documents in named collections. Reads and counts can
take a collection descriptor when the backend supports joins.

Use the key-value interface to look up, upsert, and delete values by key. Reads
accept an optional fallback whose persistence depends on the backend. Calling
`delete()` without a key clears the underlying store.

## Exports

| Export                                                                     | Kind      | Description                                                    |
| -------------------------------------------------------------------------- | --------- | -------------------------------------------------------------- |
| [`IZDatabaseDocument`](./database-document.mts)                            | Interface | Defines bulk document operations.                              |
| [`IZDatabaseDocumentCollection`](./database-document-collection.mts)       | Interface | Describes a collection and its left outer joins.               |
| [`ZDatabaseDocumentCollectionBuilder`](./database-document-collection.mts) | Class     | Builds collection descriptors for backends that support joins. |
| [`IZDatabaseMemory`](./database-memory.mts)                                | Interface | Defines key-value operations.                                  |
