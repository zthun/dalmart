import type { ZDatabaseRow } from "../data/database-row.mjs";

/**
 * Inserts records into the target table.
 */
export interface IZDatabaseTransactionInsert<T extends ZDatabaseRow> {
  /**
   * A branding marker for insert transactions.
   */
  __type: "insert";

  /**
   * The objects to insert.
   */
  values: T[];
}
