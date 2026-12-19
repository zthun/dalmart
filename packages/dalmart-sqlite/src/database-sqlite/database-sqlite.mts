import { DatabaseSync } from "node:sqlite";

import {
  type IZDatabaseOptions,
  type IZDatabaseRelational,
  type ZDatabaseParameters,
  type ZDatabaseRow,
} from "@zthun/dalmart-db";
import { createError } from "@zthun/helpful-fn";

export class ZDatabaseSqlite implements IZDatabaseRelational {
  private readonly _client: DatabaseSync;

  public constructor(options: IZDatabaseOptions = {}) {
    const { url = ":memory:", timeout } = options;
    this._client = new DatabaseSync(url, { timeout });
  }

  public close(): void {
    this._client.close();
  }

  public exec(sql: string): Promise<void> {
    try {
      this._client.exec(sql);
      return Promise.resolve();
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }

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
