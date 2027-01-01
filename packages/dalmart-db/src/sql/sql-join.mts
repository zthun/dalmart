import type { ZSqlSource } from "./sql-source.mjs";

/** How a joined table contributes rows to the result. */
export enum ZSqlTableJoinKind {
  Left = "left",
  Right = "right",
  Inner = "inner",
  Cross = "cross",
  Full = "full",
}

/**
 * One join in a table expression. Equality joins compare two qualified
 * columns. A cross join pairs all rows without comparing columns.
 *
 * @typeParam S -
 *        The table source, including its alias if supplied.
 * @typeParam C -
 *        Qualified column references retained for schema validation.
 */
export interface IZTableJoin<
  S extends ZSqlSource = ZSqlSource,
  C extends string = string extends S ? string : never,
> {
  /** Table introduced by this join. */
  source: S;

  /** Rule for combining rows. */
  kind: ZSqlTableJoinKind;

  /** First equality operand, or an empty string for a cross join. */
  left: C | "";

  /** Second equality operand, or an empty string for a cross join. */
  right: C | "";
}
