import type { PathLike } from "node:fs";

import type { ZDatabaseRow } from "../data/database-row.mjs";

/**
 * Represents a relational database.
 */
export interface IZDatabaseRelational {
  /**
   * Executes a sql script.
   *
   * @param script -
   *        The script to execute.
   */
  exec(script: PathLike): Promise<void>;

  /**
   * Runs a query against the database that reads rows.
   *
   * @param sql -
   *        The sql query to perform.
   *
   * @returns
   *        The resulting rows from the query.
   */
  query<T extends ZDatabaseRow = ZDatabaseRow>(q: string): Promise<T[]>;

  /**
   * Performs a transaction against the database that modifies rows.
   *
   * @param sql -
   *        The transaction query to perform.
   *
   * @returns
   *        The total number of rows affected.
   */
  transact(sql: string): Promise<number>;
}
