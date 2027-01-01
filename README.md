# Dalmart

Dalmart provides a common data access layer for relational, document, and
key-value databases. Define your services against shared TypeScript interfaces
and choose an adapter for the storage engine you need. You can query documents
without defining an ORM model schema.

- **Relational:** Write SQL directly or use the
  [typed SQL builder](./packages/dalmart-db/src/sql/README.md) to compile
  selects, joins, counts, and inserts for SQLite or PostgreSQL. Prepare SQL with
  `sql`, then bind values with `query` to read rows or `run` to write them. Use
  `exec` for scripts supplied as Node.js readable streams. Both adapters return
  integer columns and
  [SQL counts](./packages/dalmart-db/src/sql/README.md#count-rows-and-non-null-values)
  as `bigint` and support
  [schema migrations](./packages/dalmart-db/src/migration/README.md). See the
  [SQLite examples](./packages/dalmart-sqlite/README.md) for prepared statements
  and schema migrations.
- **Document:** Insert batches, filter updates and deletes, count matches, sort
  results, and read pages from a named collection.
- **Key-value:** Read, upsert, and delete values by key. The adapter determines
  whether a read saves the fallback value for a missing key. Redis, Web Storage,
  and localForage save non-null fallbacks; JSON files do not.

## Packages

| Package                                                            | Purpose                                                                                         |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| [`@zthun/dalmart-db`](./packages/dalmart-db/README.md)             | Database interfaces, SQL builders, Kysely integration, migrations, and connection options.      |
| [`@zthun/dalmart-sqlite`](./packages/dalmart-sqlite/README.md)     | SQLite for Node.js with parameterized SQL and Postgrator migrations.                            |
| [`@zthun/dalmart-postgres`](./packages/dalmart-postgres/README.md) | PostgreSQL for Node.js with connection pools, positional parameters, and Postgrator migrations. |
| [`@zthun/dalmart-mongo`](./packages/dalmart-mongo/README.md)       | MongoDB document storage with bulk writes, filtering, sorting, and pagination.                  |
| [`@zthun/dalmart-redis`](./packages/dalmart-redis/README.md)       | Redis key-value database for JSON values.                                                       |
| [`@zthun/dalmart-fs`](./packages/dalmart-fs/README.md)             | Key-value storage in one JSON file and document storage in folders.                             |
| [`@zthun/dalmart-storage`](./packages/dalmart-storage/README.md)   | Key-value storage through browser local storage or session storage.                             |
| [`@zthun/dalmart-forage`](./packages/dalmart-forage/README.md)     | Browser key-value storage through localForage.                                                  |
| [`@zthun/dalmart-memory`](./packages/dalmart-memory/README.md)     | Temporary MongoDB and in-memory key-value servers for testing.                                  |
| [`@zthun/dalmart-test`](./packages/dalmart-test/README.md)         | Private Vitest suite for relational adapters and schema migrations.                             |

## Development

Use Yarn 4.19.0 (pinned in `package.json`). From the repository root:

```sh
yarn install
yarn check
yarn lint
yarn test
yarn build
```

`yarn check` includes
[SQL type checks](./packages/dalmart-test/__test/sql-types.mts) for schema
names, aliases, joins, counts, and insert values. `yarn test` runs Vitest with
coverage. The relational adapters share a
[test suite](./packages/dalmart-test/README.md) that applies and reverses
migrations on disposable databases.

## License

Licensed under the [MIT License](./LICENSE).
