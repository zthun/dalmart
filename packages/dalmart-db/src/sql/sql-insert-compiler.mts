import type { IZSqlCompilable } from "./sql-compilable.mjs";

/**
 * Keys whose values allow `null` or `undefined`.
 *
 * @typeParam Row -
 *        The table row to inspect for fields that may be omitted.
 */
type ZOptionalColumns<Row> = {
  [K in keyof Row]-?: null extends Row[K]
    ? K
    : undefined extends Row[K]
      ? K
      : never;
}[keyof Row];

/**
 * An input row in which nullable and optional columns may be omitted.
 *
 * @typeParam R -
 *        The complete row type declared for the destination table.
 */
export type ZSqlInsertRow<R> = Omit<R, ZOptionalColumns<R>> &
  Partial<Pick<R, ZOptionalColumns<R>>>;

/**
 * A batch of rows for one INSERT statement.
 *
 * @typeParam R -
 *        The destination row type shared by all entries in the batch.
 */
export type ZSqlInsertRows<R> = readonly ZSqlInsertRow<R>[];

/**
 * Builds an INSERT for one table.
 *
 * @typeParam R -
 *        The table row type that determines required and optional inputs.
 */
export interface IZSqlInsertCompiler<R> extends IZSqlCompilable {
  /**
   * Supplies values for the INSERT.
   *
   * @param rows -
   *        One row or a batch of rows for the same table.
   *
   * @returns
   *        A compiler with the supplied values bound as parameters.
   */
  values(rows: ZSqlInsertRow<R> | ZSqlInsertRows<R>): IZSqlInsertCompiler<R>;
}
