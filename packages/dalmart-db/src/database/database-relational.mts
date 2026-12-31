import type { IZDatabaseMigration } from "../migration/database-migration.mjs";
import type { IZSqlDialect } from "../sql/sql-dialect.mjs";

/**
 * Represents a single row in a relational database.
 */
export type ZDatabaseRow = Record<string, any>;

/**
 * Positional values for `query` and `run`. Use `?` placeholders in SQLite
 * or `$1`, `$2`, and so on in PostgreSQL. The driver determines valid values.
 * Placeholders represent values, not table names, column names, or SQL syntax.
 */
export type ZDatabaseParameters = readonly unknown[];

/**
 * A SQL statement prepared by {@link IZDatabaseRelational.sql}.
 * Pass the statement to `query` or `run` on the connection that prepared it.
 *
 * @typeParam THandle -
 *        The adapter's statement type. Defaults to `unknown` so clients
 *        can use the statement without depending on the driver.
 */
export interface ZSqlStatement<THandle = unknown> {
  /**
   * The native handle the adapter uses to execute the statement.
   */
  handle: THandle;
}

/**
 * Executes SQL scripts and parameterized statements against a relational database.
 *
 * @typeParam THandle -
 *        The handle type wrapped by {@link ZSqlStatement}. Leave it as
 *        `unknown` unless you need access to driver-specific operations.
 */
export interface IZDatabaseRelational<THandle = unknown> {
  /**
   * The name of the driver for this relational database.
   */
  readonly driver: string;

  /**
   * Builds SELECT and INSERT statements with this driver's placeholders.
   *
   * @typeParam TSchema -
   *        A map of table names to row types for compile-time checks.
   *
   * @returns
   *        A compiler factory. Prepare the compiled SQL with `sql` and pass
   *        its parameters to `query` or `run`.
   */
  dialect<TSchema = ZDatabaseRow>(): IZSqlDialect<TSchema>;

  /**
   * Creates a schema migrator for this database without running any scripts.
   *
   * @param migrations -
   *        A file glob matching numbered migration scripts.
   *
   * @returns
   *        A migrator configured for this adapter's driver.
   */
  migrator(migrations: string): IZDatabaseMigration;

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

  /**
   * Releases the connection or pool.
   *
   * @returns
   *        A promise that resolves when shutdown completes or rejects if
   *        the adapter cannot release its resources.
   */
  close(): Promise<void>;
}
