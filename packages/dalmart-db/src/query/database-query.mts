import type { IZFilter, IZSort } from "@zthun/helpful-query";

import type { ZDatabaseColumn } from "./database-column.mjs";
import type { ZDatabaseTable } from "./database-table.mjs";

/**
 * Represents a query to a database.
 */
export interface IZDatabaseQuery {
  /**
   * The fields to select from the final output source.
   */
  select?: ZDatabaseColumn[];

  /**
   * The source to select from.
   */
  from: ZDatabaseTable;

  /**
   * The culling filter on the dataset.
   */
  where?: IZFilter;

  /**
   * The sort order on the dataset.
   */
  orderBy?: IZSort;

  /**
   * The maximum number of rows to take.
   */
  top?: number;

  /**
   * The number of rows to skip.
   */
  skip?: number;
}
