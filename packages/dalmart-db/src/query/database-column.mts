import type { IZDatabaseTarget } from "./database-target.mjs";

/**
 * Database columns
 */
export interface IZDatabaseColumn extends IZDatabaseTarget {
  /**
   * The column name.
   */
  name: string;

  /**
   * Supported aggregate function.
   */
  aggregate?: "count";

  /**
   * The alias for the column.
   */
  alias?: string;
}

/**
 * Represents a target column in a table.
 *
 * Note that passing * as a column name selects everything.
 */
export type ZDatabaseColumn = string | IZDatabaseColumn;
