/**
 * Represents a single row in a relational database.
 */
export type ZDatabaseRow = Record<string, any>;

/** A single SQL value. Use an array buffer view for binary data. */
export type ZDatabaseParameter =
  null | number | bigint | string | NodeJS.ArrayBufferView;

/**
 * An array binds values in placeholder order. An object binds values by name.
 * Placeholders represent values, not table names, column names, or SQL syntax.
 */
export type ZDatabaseParameters =
  ZDatabaseParameter[] | Record<string, ZDatabaseParameter>;

/**
 * Executes SQL scripts and parameterized statements against a relational database.
 */
export interface IZDatabaseRelational {
  /**
   * Executes a SQL script without returning rows.
   *
   * The promise rejects if execution fails.
   *
   * @param script -
   *        The script to execute.
   */
  exec(script: string): Promise<void>;

  /**
   * Reads all rows from one SQL statement.
   *
   * @typeParam T -
   *        The expected row shape. This type does not validate the result.
   *
   * @param sql -
   *        The SQL statement to execute.
   * @param parameters -
   *        Values to bind to the query.
   *
   * @returns
   *        A promise that resolves to the matching rows, or an empty array
   *        if none match. It rejects if preparation, binding, or execution fails.
   */
  query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: string,
    parameters?: ZDatabaseParameters,
  ): Promise<T[]>;

  /**
   * Executes one write statement. Separate calls do not form a transaction.
   *
   * @param sql -
   *        The SQL statement to execute.
   * @param parameters -
   *        Values to bind to the statement.
   *
   * @returns
   *        A promise that resolves to the number of affected rows or rejects
   *        if preparation, binding, or execution fails.
   */
  transact(sql: string, parameters?: ZDatabaseParameters): Promise<number>;
}
