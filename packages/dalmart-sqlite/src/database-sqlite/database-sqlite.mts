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
 * Alias to statement sync.
 */
export type ZSqlStatement = StatementSync;

/**
 * Opens one SQLite connection using Node's synchronous SQLite driver.
 * Statements run synchronously and report results or errors through promises.
 * Call {@link ZDatabaseSqlite.close} when finished.
 */
export class ZDatabaseSqlite implements IZDatabaseRelational<ZSqlStatement> {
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

  public sql(query: string): Promise<ZSqlStatement> {
    return this._try(() => {
      const statement = this._client.prepare(query);
      return Promise.resolve(statement);
    });
  }

  /** {@inheritDoc IZDatabaseRelational.exec} */
  public exec(stream: NodeJS.ReadableStream): Promise<void> {
    return this._try(async () => {
      this._client.exec(await text(stream));
      return Promise.resolve();
    });
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: ZSqlStatement,
    params: ZDatabaseParameters = [],
  ): Promise<T[]> {
    return this._try(() => {
      const result = Array.isArray(params)
        ? sql.all(...params)
        : sql.all(params);

      return Promise.resolve(result as T[]);
    });
  }

  /** {@inheritDoc IZDatabaseRelational.transact} */
  public run(
    sql: ZSqlStatement,
    params: ZDatabaseParameters = [],
  ): Promise<number> {
    return this._try(() => {
      const { changes } = Array.isArray(params)
        ? sql.run(...params)
        : sql.run(params);

      return Promise.resolve(Number(changes));
    });
  }
}
