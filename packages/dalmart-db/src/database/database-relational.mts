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
 * A sql statement prepared by a given adapter.
 *
 * @typeParam THandle -
 *            The handle statement type that the adapter prepares.
 *            Defaults to unknown.  You do no need to know what
 *            type of handle the underlying implementation is,
 *            you can stick with unknown.  This is only really used
 *            internally to make it easier to work with.
 */
export interface ZSqlStatement<THandle = unknown> {
  /**
   * The prepared adapter handle.
   */
  handle: THandle;
}

/**
 * Executes SQL scripts and parameterized statements against a relational database.
 *
 * @typeParam THandle -
 *            The handle statement type that the adapter prepares.
 *            Defaults to unknown.  You do no need to know what
 *            type of handle the underlying implementation is,
 *            you can stick with unknown.  This is only really used
 *            internally to make it easier to work with, but it provided
 *            here in case you need to do something very specialized with
 *            a handle type.
 */
export interface IZDatabaseRelational<THandle = unknown> {
  /**
   * Prepares one SQL statement for use with `query` or `run` without executing it.
   *
   * @param query -
   *        SQL text with optional placeholders for bound values.
   *
   * @returns
   *        A promise that resolves to the prepared statement or rejects if
   *        the database cannot prepare it.
   */
  sql(query: string): Promise<ZSqlStatement<THandle>>;

  /**
   * Executes a SQL script without binding parameters or returning rows.
   *
   * @param stream -
   *        A readable stream containing one or more SQL statements.
   *
   * @returns
   *        A promise that resolves when execution finishes or rejects if
   *        reading the stream or executing the script fails.
   */
  exec(stream: NodeJS.ReadableStream): Promise<void>;

  /**
   * Reads all rows from one SQL statement.
   *
   * @typeParam T -
   *        The expected row shape. This type does not validate the result.
   *
   * @param sql -
   *        A statement prepared by `sql` on this connection.
   * @param params -
   *        Values to bind to the query.
   *
   * @returns
   *        A promise that resolves to the matching rows, or an empty array
   *        if none match. It rejects if binding or execution fails.
   */
  query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: ZSqlStatement<THandle>,
    params?: ZDatabaseParameters,
  ): Promise<T[]>;

  /**
   * Executes one write statement. Separate calls do not form a transaction.
   *
   * @param sql -
   *        A statement prepared by `sql` on this connection.
   * @param params -
   *        Values to bind to the statement.
   *
   * @returns
   *        A promise that resolves to the number of affected rows or rejects
   *        if binding or execution fails.
   */
  run(
    sql: ZSqlStatement<THandle>,
    params?: ZDatabaseParameters,
  ): Promise<number>;
}
