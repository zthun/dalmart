import type {
  IZDatabaseQuery,
  IZDatabaseRelational,
  IZDatabaseTransaction,
  ZDatabaseRow,
} from "@zthun/dalmart-db";

/**
 * Represents a relational database wrapper for sqlite.
 */
export class ZDatabaseSqlite implements IZDatabaseRelational {
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    q: IZDatabaseQuery,
  ): Promise<T[]> {
    throw new Error("Method not implemented.");
  }

  public transact(t: IZDatabaseTransaction): Promise<number> {
    throw new Error("Method not implemented.");
  }
}
