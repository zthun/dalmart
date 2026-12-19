import { DatabaseSync } from "node:sqlite";

import {
  type IZDatabaseOptions,
  type IZDatabaseRelational,
  type ZDatabaseRow,
} from "@zthun/dalmart-db";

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
    this._client.exec(sql);
    return Promise.resolve();
  }

  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: string,
  ): Promise<T[]> {
    const result = this._client.prepare(sql).all();
    return Promise.resolve(result as T[]);
  }

  public transact(sql: string): Promise<number> {
    const { changes } = this._client.prepare(sql).run();

    return Promise.resolve(Number(changes));
  }
}
