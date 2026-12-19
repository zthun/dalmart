import type { IZFilter } from "@zthun/helpful-query";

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
