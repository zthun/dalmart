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
 *
 * @typeParam TStatement  
 *            The type of statement that query and run can be invoked upon.
 */
export interface IZDatabaseRelational<TStatement> {
  /**
   * Converts from a candidate query string to a sql statement.
   *
   * This prepares the query to be utilized by this given engine.
   *
   * @param query -
   *        The sql statement to validate.
   *
   * @returns
   *        The statement that can be acted upon.  Returns a rejected promise
   *        if the query is invalid.
   */
  sql(query: string): Promise<TStatement>;

  /**
   * Executes a SQL script without returning rows.
   *
   * The promise rejects if execution fails.
   *
   * @param stream -
   *        The stream that contains the script.
   *
   * @returns
   *        A promise that resolves once the stream has
   *        be read and executed.  Returns a rejected promise
   *        if the stream statements are invalid.
   */
  exec(stream: NodeJS.ReadableStream): Promise<void>;

  /**
   * Reads all rows from one SQL statement.
   *
   * @typeParam T -
   *        The expected row shape. This type does not validate the result.
   *
   * @param sql -
   *        The SQL statement to execute.
   * @param params -
   *        Values to bind to the query.
   *
   * @returns
   *        A promise that resolves to the matching rows, or an empty array
   *        if none match. It rejects if preparation, binding, or execution fails.
   */
  query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: TStatement,
    params?: ZDatabaseParameters,
  ): Promise<T[]>;

  /**
   * Executes one write statement. Separate calls do not form a transaction.
   *
   * @param sql -
   *        The SQL statement to execute.
   * @param params -
   *        Values to bind to the statement.
   *
   * @returns
   *        A promise that resolves to the number of affected rows or rejects
   *        if preparation, binding, or execution fails.
   */
  run(sql: TStatement, params?: ZDatabaseParameters): Promise<number>;
}
