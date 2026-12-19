import type { IZFilter } from "@zthun/helpful-query";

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

/**
 * Delete records from a table.
 */
export interface IZDatabaseTransactionDelete {
  /**
   * A branding marker for delete transactions.
   */
  __type: "delete";

  /**
   * The scope of values to delete.
   *
   * If this is falsy, then it is the equivalent
   * of deleting the entire table.
   */
  where?: IZFilter;
}
