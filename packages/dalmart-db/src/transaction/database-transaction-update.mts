import type { IZFilter } from "@zthun/helpful-query";

import type { ZDatabaseRow } from "../data/database-row.mjs";

/**
 * Updates existing records in the target table.
 */
export interface IZDatabaseTransactionUpdate<T extends ZDatabaseRow> {
  /**
   * A branding marker for update transactions.
   */
  __type: "update";

  /**
   * The values to update for rows that match the given where scope.
   */
  template: Partial<T>;

  /**
   * The scope of values to update.
   *
   * If this is falsy, be careful, all records will be updated.
   */
  where?: IZFilter;
}
