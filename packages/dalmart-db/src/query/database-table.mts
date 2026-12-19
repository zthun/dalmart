import type { IZFilter } from "@zthun/helpful-query";

import type { IZDatabaseTarget } from "./database-target.mjs";

/**
 * Represents a table join.
 */
export interface IZDatabaseTableJoin {
  /**
   * The left table.
   */
  left: IZDatabaseTarget;

  /**
   * The right table.
   */
  right: IZDatabaseTarget;

  /**
   * The join type.
   */
  type?: "inner" | "left" | "union" | "cross";

  /**
   * The filter comparator for joining the tables.
   */
  on?: IZFilter;
}

/**
 * Represents a table source.
 */
export type ZDatabaseTable = string | IZDatabaseTarget | IZDatabaseTableJoin;
