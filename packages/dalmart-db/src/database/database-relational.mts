import type { ZDatabaseRow } from "../data/database-row.mjs";
import type { IZDatabaseQuery } from "../query/database-query.mjs";
import type { IZDatabaseTransaction } from "../transaction/database-transaction.mjs";

/**
 * Represents a relational database.
 */
export interface IZDatabaseRelational {
  /**
   * Runs a query against the database.
   *
   * @param q -
   *        The query to perform.
   *
   * @returns
   *        The resulting rows from the query.
   */
  query<T extends ZDatabaseRow = ZDatabaseRow>(
    q: IZDatabaseQuery,
  ): Promise<T[]>;

  /**
   * Performs a transaction against the database.
   *
   * @param t -
   *        The transaction descriptor.
   *
   * @returns
   *        The total number of rows affected.
   */
  transact(t: IZDatabaseTransaction): Promise<number>;
}
