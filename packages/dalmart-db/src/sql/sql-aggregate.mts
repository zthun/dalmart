/** SQL functions that summarize a set of rows. */
export enum ZSqlAggregateKind {
  /** Counts rows for `*` or non-null values for a column. */
  Count = "count",
}

/**
 * A selectable aggregate that preserves its input reference for scope checks.
 *
 * @typeParam N -
 *        The input column name or `*` for all rows.
 * @typeParam A -
 *        The result column name.
 */
export interface IZSqlAggregate<
  N extends string = string,
  A extends string = string,
> {
  /** Function the dialect applies to the input. */
  readonly kind: ZSqlAggregateKind;
  /** Column reference in the query scope, or `*` for all rows. */
  readonly column: N;
  /** Key under which the result appears in the returned row. */
  readonly alias: A;

  /**
   * Gives the aggregate a result column name.
   *
   * @param alias -
   *        Use a distinct name for each aggregate in the same selection.
   *
   * @returns
   *        A new expression with the same input and the supplied alias.
   */
  as<T extends string>(alias: T): IZSqlAggregate<N, T>;
}
