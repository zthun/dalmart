import type { ZSqlSource } from "./sql-source.mjs";

/** How a joined table contributes rows to the result. */
export enum ZSqlTableJoinKind {
  Left = "left",
  Right = "right",
  Inner = "inner",
  Cross = "cross",
  Full = "full",
}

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
