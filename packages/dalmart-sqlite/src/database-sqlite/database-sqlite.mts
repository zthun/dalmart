import { DatabaseSync } from "node:sqlite";

import type {
  IZDatabaseOptions,
  IZDatabaseRelational,
  ZDatabaseParameters,
  ZDatabaseRow,
  ZSql,
} from "@zthun/dalmart-db";
import { createError } from "@zthun/helpful-fn";

/**
 * Opens one SQLite connection using Node's synchronous SQLite driver.
 * Statements run synchronously and report results or errors through promises.
 * Call {@link ZDatabaseSqlite.close} when finished.
 */
export class ZDatabaseSqlite implements IZDatabaseRelational {
  private readonly _client: DatabaseSync;

  /**
   * Initializes a new instance of this object.
   *
   * @param options -
   *        Set `url` to a database file path or omit it for a private
   *        in-memory database. `timeout` sets the lock wait in milliseconds.
   *
   * @throws
   *        An error if SQLite cannot open the database.
   */
  public constructor(options: IZDatabaseOptions = {}) {
    const { url = ":memory:", timeout } = options;
    this._client = new DatabaseSync(url, { timeout });
  }

  /** Closes the connection and discards any in-memory database. */
  public close(): void {
    this._client.close();
  }

  private async _try<R>(doFn: () => Promise<R>) {
    try {
      return await doFn();
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }

  public sql(query: string): Promise<ZSql> {
    return this._try(() => {
      this._client.prepare(query);
      return Promise.resolve(query as ZSql);
    });
  }

  /** {@inheritDoc IZDatabaseRelational.exec} */
  public exec(sql: ZSql): Promise<void> {
    return this._try(() => {
      this._client.exec(sql);
      return Promise.resolve();
    });
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: ZSql,
    params: ZDatabaseParameters = [],
  ): Promise<T[]> {
    return this._try(() => {
      const statement = this._client.prepare(sql);
      const result = Array.isArray(params)
        ? statement.all(...params)
        : statement.all(params);

      return Promise.resolve(result as T[]);
    });
  }

  /** {@inheritDoc IZDatabaseRelational.transact} */
  public run(sql: ZSql, params: ZDatabaseParameters = []): Promise<number> {
    return this._try(() => {
      const statement = this._client.prepare(sql);
      const { changes } = Array.isArray(params)
        ? statement.run(...params)
        : statement.run(params);

      return Promise.resolve(Number(changes));
    });
  }
}
