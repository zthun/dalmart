import type { PathLike } from "node:fs";

/**
 * Represents a single row in a relational database.
 */
export type ZDatabaseRow = Record<string, any>;

export type ZDatabaseParameter =
  null | number | bigint | string | NodeJS.ArrayBufferView;

/** Values bound to SQL placeholders by position or name. */
export type ZDatabaseParameters =
  ZDatabaseParameter[] | Record<string, ZDatabaseParameter>;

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
   * @param parameters -
   *        Values to bind to the query.
   *
   * @returns
   *        The resulting rows from the query.
   */
  query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: string,
    parameters?: ZDatabaseParameters,
  ): Promise<T[]>;

  /**
   * Performs a transaction against the database that modifies rows.
   *
   * @param sql -
   *        The transaction query to perform.
   * @param parameters -
   *        Values to bind to the statement.
   *
   * @returns
   *        The total number of rows affected.
   */
  transact(sql: string, parameters?: ZDatabaseParameters): Promise<number>;
}
