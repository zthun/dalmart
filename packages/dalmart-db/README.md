# Dalmart Database

Use the core Dalmart package to write services against shared relational,
document, and key-value interfaces. Choose a backend adapter to run the
operations.

## Installation

```sh
npm install @zthun/dalmart-db @zthun/helpful-query
# Or use Yarn
yarn add @zthun/dalmart-db @zthun/helpful-query
```

The document example directly imports query builders from
`@zthun/helpful-query`.

## Features

- [Database interfaces](./src/database/README.md)
- [Schema migrations](./src/migration/README.md)
- [Database options](./src/options/README.md)
- [SQL statements](./src/sql/README.md) for typed selects, joins, counts, and
  inserts
- [Kysely SQL dialect](./src/sql-kysely/README.md) for adapter authors

## Relational Database

Use `IZDatabaseRelational` to prepare handwritten or generated SQL.
`await db.sql(text)` returns a `ZSqlStatement` you can pass to `query` or `run`
without specifying the adapter's handle type.

The following example uses SQLite's `?` placeholder and binds the name when
executing the query.

```ts
import type { IZDatabaseRelational } from "@zthun/dalmart-db";

type Pokemon = { id: bigint; name: string };

export async function findPokemon(db: IZDatabaseRelational, name: string) {
  const select = await db.sql("SELECT id, name FROM pokemon WHERE name = ?");
  return db.query<Pokemon>(select, [name]);
}
```

For writes, pass a prepared statement and its values to `run` to get the
affected row count. For a script, pass a Node.js readable stream to `exec`. See
the [SQLite example](../dalmart-sqlite/README.md#read-and-write-rows) for both
operations.

Both SQLite and PostgreSQL return integer columns as `bigint`. PostgreSQL uses
numbered placeholders such as `$1` instead of `?`.

Call `db.migrator("migrations/*.sql")` to get an `IZDatabaseMigration`. Use
`migrate()` for the latest version, `migrate("1")` for a specific target, and
`version()` to read the current version as a `bigint`.

### Compile an Insert

Use `dialect<Schema>()` to share one insert between SQLite and PostgreSQL. The
adapter chooses the placeholder syntax. The example assumes the `pokemon` table
already exists and returns the number of inserted rows.

```ts
import type { IZDatabaseRelational } from "@zthun/dalmart-db";

type Schema = { pokemon: { id: bigint; name: string } };

export async function seedPokemon(db: IZDatabaseRelational) {
  const { sql, parameters } = db
    .dialect<Schema>()
    .insert("pokemon")
    .values([
      { id: 1n, name: "bulbasaur" },
      { id: 2n, name: "ivysaur" },
    ])
    .compile();

  return db.run(await db.sql(sql), parameters);
}
```

For reads, start with `from` and pass the prepared statement and parameters to
`query`. See
[joining and aliasing tables](./src/sql/README.md#join-and-alias-tables).

### Count Matching Rows

Use the same filter for a count and a page of results. Each call to `select`
returns a new compiler, so the page limit applies only to the second query.

```ts
import type { IZDatabaseRelational } from "@zthun/dalmart-db";
import { ZSql } from "@zthun/dalmart-db";
import type { IZFilter } from "@zthun/helpful-query";
import { ZSortBuilder } from "@zthun/helpful-query";

type Pokemon = { id: bigint; name: string };

export async function firstPage(db: IZDatabaseRelational, filter: IZFilter) {
  const matches = db
    .dialect<{ pokemon: Pokemon }>()
    .from("pokemon")
    .filter(filter);
  const total = matches.select(ZSql.count()).compile();
  const byId = new ZSortBuilder().ascending("id").build();
  const page = matches.select("*").sort(byId).page(1, 10).compile();

  const [row] = await db.query<{ count: bigint }>(
    await db.sql(total.sql),
    total.parameters,
  );
  const data = await db.query<Pokemon>(await db.sql(page.sql), page.parameters);
  return { count: row.count, data };
}
```

SQLite and PostgreSQL return `bigint` counts. To count only populated fields,
see
[count rows and non-null values](./src/sql/README.md#count-rows-and-non-null-values).

## Document Database

Document databases store documents, usually as JSON-like objects with key-value
pairs. MongoDB is one example of a document database.

Dalmart's document database interface defines create, read, update, delete, and
count operations. Pass a one-element array to insert a single document. Updates
and deletes apply to documents matching an optional filter and return a count.
Omitting the filter updates or deletes all documents in the collection.

Dalmart uses request, filter, and sort types from `@zthun/helpful-query` to
provide a common API across implementations. Reads accept a data request for
filtering, sorting, and pagination. Counts accept a filter. Both MongoDB and the
JSON folder adapter take a string collection name. Use a relational adapter for
SQL joins.

### Document Database Example

```ts
import type { IZDatabaseDocument } from "@zthun/dalmart-db";
import type { IZDataRequest, IZFilter, IZPage } from "@zthun/helpful-query";
import {
  ZDataRequestBuilder,
  ZFilterBinaryBuilder,
  ZPageBuilder,
} from "@zthun/helpful-query";

interface IZPokemon {
  _id?: string;
  name: string;
}

export class PokemonService {
  public static readonly Collection = "Pokemon";

  public constructor(private _dal: IZDatabaseDocument) {}

  public async list(req: IZDataRequest): Promise<IZPage<IZPokemon>> {
    const count = await this._dal.count(PokemonService.Collection, req.filter);
    const data = await this._dal.read<IZPokemon>(
      PokemonService.Collection,
      req,
    );
    return new ZPageBuilder().count(count).data(data).build();
  }

  public async get(id: string): Promise<IZPokemon | undefined> {
    const byId = new ZFilterBinaryBuilder()
      .subject("_id")
      .equal()
      .value(id)
      .build();
    const req = new ZDataRequestBuilder().page(1).size(1).filter(byId).build();
    const [result] = await this._dal.read<IZPokemon>(
      PokemonService.Collection,
      req,
    );
    return result;
  }

  public async create(template: IZPokemon): Promise<IZPokemon> {
    // Dalmart always operates with bulk in mind.
    const [result] = await this._dal.create(PokemonService.Collection, [
      template,
    ]);
    return result;
  }

  public async createAll(templates: IZPokemon[]): Promise<IZPokemon[]> {
    return this._dal.create(PokemonService.Collection, templates);
  }

  public update(template: Partial<IZPokemon>, filter: IZFilter) {
    // Everything matching the filter will be updated with the fields in the partial template.
    return this._dal.update(PokemonService.Collection, template, filter);
  }

  public async delete(id: string): Promise<number> {
    const byId = new ZFilterBinaryBuilder()
      .subject("_id")
      .equal()
      .value(id)
      .build();
    return this._dal.delete(PokemonService.Collection, byId);
  }

  public async purge(): Promise<number> {
    // Deletes all documents in the collection.
    return this._dal.delete(PokemonService.Collection);
  }
}
```

## Memory Database

The `IZDatabaseMemory` interface represents key-value storage, including Redis,
browser local and session storage, localForage, and JSON files. It provides
`read`, `upsert`, and `delete` operations. Reading a missing key returns `null`
unless you supply a fallback. Redis, Web Storage, and localForage save a
non-null fallback. The JSON file adapter returns it without writing the file.
Deleting without a key clears all keys in the underlying store.

### Memory Database Example

```ts
import type { IZDatabaseMemory } from "@zthun/dalmart-db";

interface IZPokemon {
  _id?: string;
  name: string;
}

export class PokemonCache {
  public constructor(private _dal: IZDatabaseMemory) {}

  public async read(
    id: string,
    retrieve: () => Promise<IZPokemon>,
  ): Promise<IZPokemon> {
    const result = await this._dal.read<IZPokemon>(id);

    if (result != null) {
      return result;
    }

    const value = await retrieve();
    return this.update(id, value);
  }

  public update(key: string, value: IZPokemon): Promise<IZPokemon> {
    return this._dal.upsert(key, value);
  }

  public async bust(id: string): Promise<void> {
    await this._dal.delete(id);
  }
}
```
