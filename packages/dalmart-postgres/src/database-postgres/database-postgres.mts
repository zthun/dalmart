import { text } from "node:stream/consumers";

import type {
  IZDatabaseMigration,
  IZDatabaseOptions,
  IZDatabaseRelational,
  ZDatabaseParameters,
  ZDatabaseRow,
  ZSqlStatement,
} from "@zthun/dalmart-db";
import { ZDatabaseMigrationPostgrator } from "@zthun/dalmart-db";
import { createError } from "@zthun/helpful-fn";
import { Pool } from "pg";

/**
 * Opens one PostgreSQL connection pool using the pg driver. Statements carry
 * the SQL text as their handle because PostgreSQL has no client-side prepare
 * step; bind values only when executing.
 *
 * PostgreSQL only supports positional parameters supplied as an array. Named
 * parameters are rejected with an error until they are removed from the
 * interface entirely.
 *
 * Call {@link ZDatabasePostgres.close} when finished.
 */
export class ZDatabasePostgres implements IZDatabaseRelational<string> {
  private readonly _options: IZDatabaseOptions;
  private readonly _pool: Pool;
  public readonly driver = "pg";

  /**
   * Initializes a new instance of this object.
   *
   * @param options -
   *        Set `url` to a PostgreSQL connection string. `database` and
   *        `timeout` configure the pool.
   * @param pool -
   *        Use an existing pool instead of building one from `options`. Unit
   *        tests use this to run against an embedded PGlite database.
   */
  public constructor(options: IZDatabaseOptions = {}) {
    this._options = options;
    this._pool = new Pool({
      connectionString: options.url,
      database: options.database,
      connectionTimeoutMillis: options.timeout,
    });
  }

  private async _try<R>(doFn: () => R | Promise<R>) {
    try {
      return await doFn();
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }

  /** {@inheritDoc IZDatabaseRelational.migrator} */
  public migrator(migrations: string): IZDatabaseMigration {
    return new ZDatabaseMigrationPostgrator(this, {
      database: this._options.database,
      driver: "pg",
      migrations,
    });
  }

  /** {@inheritDoc IZDatabaseRelational.sql} */
  public sql(query: string): Promise<ZSqlStatement<string>> {
    return this._try(() => ({ handle: query }));
  }

  /** {@inheritdoc IZDatabaseRelational.exec} */
  public exec(stream: NodeJS.ReadableStream): Promise<void> {
    return this._try(async () => {
      await this._pool.query(await text(stream));
    });
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: ZSqlStatement<string>,
    params: ZDatabaseParameters = [],
  ): Promise<T[]> {
    return this._try(async () => {
      if (!Array.isArray(params)) {
        throw new Error(
          "PostgreSQL only supports positional parameters supplied as an array. Named parameters are not supported.",
        );
      }

      const result = await this._pool.query(sql.handle, params);
      return result.rows as T[];
    });
  }

  /** {@inheritDoc IZDatabaseRelational.run} */
  public run(
    sql: ZSqlStatement<string>,
    params: ZDatabaseParameters = [],
  ): Promise<number> {
    return this._try(async () => {
      if (!Array.isArray(params)) {
        throw new Error(
          "PostgreSQL only supports positional parameters supplied as an array. Named parameters are not supported.",
        );
      }

      const result = await this._pool.query(sql.handle, params);
      return result.command === "SELECT" ? 0 : (result.rowCount ?? 0);
    });
  }

  public async close(): Promise<void> {
    await this._pool.end();
  }
}
