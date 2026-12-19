import { DatabaseSync } from "node:sqlite";

import {
  type IZDatabaseOptions,
  type IZDatabaseRelational,
  type ZDatabaseParameters,
  type ZDatabaseRow,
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

  /** {@inheritDoc IZDatabaseRelational.exec} */
  public exec(sql: string): Promise<void> {
    try {
      this._client.exec(sql);
      return Promise.resolve();
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: string,
    parameters: ZDatabaseParameters = [],
  ): Promise<T[]> {
    try {
      const statement = this._client.prepare(sql);
      const result = Array.isArray(parameters)
        ? statement.all(...parameters)
        : statement.all(parameters);

      return Promise.resolve(result as T[]);
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }

  /** {@inheritDoc IZDatabaseRelational.transact} */
  public transact(
    sql: string,
    parameters: ZDatabaseParameters = [],
  ): Promise<number> {
    try {
      const statement = this._client.prepare(sql);
      const { changes } = Array.isArray(parameters)
        ? statement.run(...parameters)
        : statement.run(parameters);

      return Promise.resolve(Number(changes));
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }
}
