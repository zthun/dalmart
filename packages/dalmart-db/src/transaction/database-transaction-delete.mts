import type { IZFilter } from "@zthun/helpful-query";
import { get } from "lodash-es";

import type { IZDatabaseTransaction } from "./database-transaction.mjs";

/**
 * Delete records from a table.
 */
export interface IZDatabaseTransactionDelete extends IZDatabaseTransaction {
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

export function isTransactionDelete(
  t: IZDatabaseTransaction,
): t is IZDatabaseTransactionDelete {
  return get(t, "__type") === "delete";
}
