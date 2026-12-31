import type { ZDatabaseParameters } from "../database/database-relational.mjs";

/** SQL text and the positional values needed to execute it. */
export interface IZSqlCompiled {
  /** Statement text to prepare with the originating adapter's `sql` method. */
  sql: string;
  /** Values to pass to `query` or `run` in placeholder order. */
  parameters: ZDatabaseParameters;
}

/** A statement that can be translated to the target database's SQL syntax. */
export interface IZSqlCompilable {
  /**
   * Generates SQL without preparing or executing the statement.
   *
   * @returns
   *        The SQL text and its ordered parameter values.
   */
  compile(): IZSqlCompiled;
}
