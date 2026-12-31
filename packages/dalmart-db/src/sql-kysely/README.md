# Kysely SQL Dialect

SQLite and PostgreSQL adapters return this implementation from `db.dialect()`.
It translates [Dalmart statements](../sql/README.md) into SQL with `?`
placeholders for SQLite or numbered placeholders such as `$1` for PostgreSQL.

## Exports

| Export                                          | Kind  | Description                                                                |
| ----------------------------------------------- | ----- | -------------------------------------------------------------------------- |
| [`ZSqlDialectKysely`](./sql-dialect-kysely.mts) | Class | Uses a configured Kysely instance to compile SELECT and INSERT statements. |

When implementing an adapter, pass your `Kysely<Schema>` instance to
`new ZSqlDialectKysely(kysely)`. Keep the compiler returned by each chained
call: the original query is reusable. Compilation does not execute the query.

## Filters and Sorting

`filter` preserves nested AND and OR groups. It supports comparisons, `IN`,
`NOT IN`, and null checks. `like` uses the pattern as supplied; `startsWith`
appends `%` and `endsWith` prepends `%`. The database determines how `LIKE`
handles case.

`sort` applies criteria in array order and skips entries with an empty subject.
Use the names visible in the query when building filter and sort criteria.
