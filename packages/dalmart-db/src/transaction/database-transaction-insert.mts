import { get } from "lodash-es";

import type { ZDatabaseRow } from "../data/database-row.mjs";
import type { IZDatabaseTransaction } from "./database-transaction.mjs";

/**
 * Inserts records into the target table.
 */
export interface IZDatabaseTransactionInsert<
  T extends ZDatabaseRow,
> extends IZDatabaseTransaction {
  /**
   * A branding marker for insert transactions.
   */
  __type: "insert";

  /**
   * The objects to insert.
   */
  values: T[];
}

export function isTransactionInsert<T extends ZDatabaseRow = ZDatabaseRow>(
  t: IZDatabaseTransaction,
): t is IZDatabaseTransactionInsert<T> {
  return get(t, "__type") === "insert";
}
