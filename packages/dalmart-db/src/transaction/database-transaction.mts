import type { IZDatabaseTarget } from "../query/database-target.mjs";

/**
 * Represents a transaction in a database.
 */
export interface IZDatabaseTransaction {
  /**
   * The table target to transact against.
   */
  target: IZDatabaseTarget;
}
