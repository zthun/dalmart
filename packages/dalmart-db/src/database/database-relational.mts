import type { IZDatabaseMigration } from "../migration/database-migration.mjs";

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
 *
 * Object keys are the bare parameter name without a driver prefix. A key that
 * includes a prefix such as `:` does not bind, and adapters reject it. Write
 * the key as `id`, not `:id`, even when the SQL placeholder is `:id`.
 */
export type ZDatabaseParameters =
  ZDatabaseParameter[] | Record<string, ZDatabaseParameter>;

/**
 * A SQL statement prepared by {@link IZDatabaseRelational.sql}.
 * Pass the statement to `query` or `run` on the connection that prepared it.
 *
 * @typeParam THandle -
 *            The adapter's native statement type. Defaults to `unknown` so
 *            clients can use the statement without depending on the driver.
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
 *            The handle type wrapped by {@link ZSqlStatement}. Leave it as
 *            `unknown` unless you need access to driver-specific operations.
 */
export interface IZDatabaseRelational<THandle = unknown> {
  /**
   * The name of the driver for this relational database.
   */
  readonly driver: string;

  /**
   * Gets the appropriate implementation of a migration that can be
   * used to migrate data between schema versions.
   *
   * @param migrations -
   *        Where the migration scripts live.
   *
   * @returns
   *        A migration object that can be used to migrate
   *        schemas across versions for the given database
   *        implementation.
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
   * Closes the connection to the database.
   */
  close(): Promise<void>;
}
