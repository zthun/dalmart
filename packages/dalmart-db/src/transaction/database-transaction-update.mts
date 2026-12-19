import type { IZFilter } from "@zthun/helpful-query";
import { get } from "lodash-es";

import type { ZDatabaseRow } from "../data/database-row.mjs";
import type { IZDatabaseTransaction } from "./database-transaction.mjs";

/**
 * Updates existing records in the target table.
 */
export interface IZDatabaseTransactionUpdate<
  T extends ZDatabaseRow,
> extends IZDatabaseTransaction {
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

export function isTransactionUpdate<T extends ZDatabaseRow = ZDatabaseRow>(
  t: IZDatabaseTransaction,
): t is IZDatabaseTransactionUpdate<T> {
  return get(t, "__type") === "update";
}
