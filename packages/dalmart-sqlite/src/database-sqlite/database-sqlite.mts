import { text } from "node:stream/consumers";

import type {
  IZDatabaseMigration,
  IZDatabaseOptions,
  IZDatabaseRelational,
  IZSqlDialect,
  ZDatabaseParameters,
  ZDatabaseRow,
  ZSqlStatement,
} from "@zthun/dalmart-db";
import {
  ZDatabaseMigrationPostgrator,
  ZSqlDialectKysely,
} from "@zthun/dalmart-db";
import { createError } from "@zthun/helpful-fn";
import Database from "better-sqlite3";
import {
  DummyDriver,
  Kysely,
  SqliteAdapter,
  SqliteIntrospector,
  SqliteQueryCompiler,
} from "kysely";

/**
 * The `better-sqlite3` statement wrapped by a {@link ZSqlStatement} from
 * {@link ZDatabaseSqlite.sql}. It belongs to the connection that prepared it.
 */
export type ZSqliteHandle = Database.Statement;

/**
 * Opens one SQLite connection using the better-sqlite3 driver.
 * Statements run synchronously and report results or errors through promises.
 *
 * Call {@link ZDatabaseSqlite.close} when finished.
 */
export class ZDatabaseSqlite implements IZDatabaseRelational<ZSqliteHandle> {
  private readonly _client: Database.Database;

  /** {@inheritDoc IZDatabaseRelational.driver} */
  public readonly driver = "sqlite3";

  /**
   * Initializes a new instance of this object.
   *
   * @param options -
   *        Set `url` to a database file path or omit it for a private
   *        in-memory database. `timeout` sets the lock wait in milliseconds
   *        and defaults to 5000.
   *
   * @throws
   *        An error if SQLite cannot open the database.
   */
  public constructor(options: IZDatabaseOptions = {}) {
    const { url = ":memory:", timeout = 5000 } = options;
    this._client = new Database(url, { timeout });
    // Every integer result is read as bigint so row fields keep a
    // deterministic type and out-of-range integers never lose precision.
    this._client.defaultSafeIntegers();
  }

  private async _try<R>(doFn: () => R | Promise<R>) {
    try {
      return await doFn();
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }

  public dialect<TSchema = ZDatabaseRow>(): IZSqlDialect<TSchema> {
    const kysely = new Kysely<TSchema>({
      dialect: {
        createDriver: () => new DummyDriver(),
        createAdapter: () => new SqliteAdapter(),
        createIntrospector: (db) => new SqliteIntrospector(db),
        createQueryCompiler: () => new SqliteQueryCompiler(),
      },
    });

    return new ZSqlDialectKysely<TSchema>(kysely);
  }

  /** {@inheritDoc IZDatabaseRelational.migrator} */
  public migrator(migrations: string): IZDatabaseMigration {
    return new ZDatabaseMigrationPostgrator(this, {
      migrations,
      driver: "sqlite3",
    });
  }

  /** {@inheritDoc IZDatabaseRelational.sql} */
  public sql(query: string): Promise<ZSqlStatement<ZSqliteHandle>> {
    return this._try(() => {
      const handle = this._client.prepare(query);
      return { handle };
    });
  }

  /** {@inheritDoc IZDatabaseRelational.exec} */
  public exec(stream: NodeJS.ReadableStream): Promise<void> {
    return this._try(async () => {
      this._client.exec(await text(stream));
    });
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: ZSqlStatement<ZSqliteHandle>,
    params: ZDatabaseParameters = [],
  ): Promise<T[]> {
    return this._try(async () => {
      if (!sql.handle.reader) {
        // This is not a read query, so run the query for its side effects
        // and return an empty array.
        await this.run(sql, params);
        return [];
      }

      const result = sql.handle.all(...params);
      return result as T[];
    });
  }

  /** {@inheritDoc IZDatabaseRelational.run} */
  public run(
    sql: ZSqlStatement<ZSqliteHandle>,
    params: ZDatabaseParameters = [],
  ): Promise<number> {
    return this._try(() => {
      const { changes } = sql.handle.run(...params);
      return Number(changes);
    });
  }

  /** {@inheritDoc IZDatabaseRelational.close} */
  public close(): Promise<void> {
    this._client.close();
    return Promise.resolve();
  }
}
