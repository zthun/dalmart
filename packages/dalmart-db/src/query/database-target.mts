/**
 * Represents a target in SQL.
 *
 * This can be a table or column.
 */
export interface IZDatabaseTarget {
  /**
   * The name of the target.
   */
  name: string;

  /**
   * The alias name of the target.
   */
  alias?: string;
}
