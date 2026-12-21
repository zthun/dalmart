import type { StatementSync } from "node:sqlite";
import { DatabaseSync } from "node:sqlite";
import { text } from "node:stream/consumers";

import type {
  IZDatabaseOptions,
  IZDatabaseRelational,
  ZDatabaseParameters,
  ZDatabaseRow,
} from "@zthun/dalmart-db";
import { createError } from "@zthun/helpful-fn";

/**
 * A reusable `node:sqlite` statement
 * tied to the connection that prepared it.
 */
export type ZSqliteStatement = StatementSync;

/**
 * Opens one SQLite connection using Node's synchronous SQLite driver.
 * Statements run synchronously and report results or errors through promises.
 * Call {@link ZDatabaseSqlite.close} when finished.
 */
export class ZDatabaseSqlite implements IZDatabaseRelational<ZSqliteStatement> {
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

  /**
   * Closes the connection and discards any in-memory database.
   */
  public close(): void {
    this._client.close();
  }

  private async _try<R>(doFn: () => R | Promise<R>) {
    try {
      return await doFn();
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }

  /** {@inheritDoc IZDatabaseRelational.sql} */
  public sql(query: string): Promise<ZSqliteStatement> {
    return this._try(() => this._client.prepare(query));
  }

  /** {@inheritdoc IZDatabaseRelational.exec} */
  public exec(stream: NodeJS.ReadableStream): Promise<void> {
    return this._try(async () => this._client.exec(await text(stream)));
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: ZSqliteStatement,
    params: ZDatabaseParameters = [],
  ): Promise<T[]> {
    return this._try(() => {
      const result = Array.isArray(params)
        ? sql.all(...params)
        : sql.all(params);

      return result as T[];
    });
  }

  /** {@inheritDoc IZDatabaseRelational.run} */
  public run(
    sql: ZSqliteStatement,
    params: ZDatabaseParameters = [],
  ): Promise<number> {
    return this._try(() => {
      const { changes } = Array.isArray(params)
        ? sql.run(...params)
        : sql.run(params);

      return Number(changes);
    });
  }
}
