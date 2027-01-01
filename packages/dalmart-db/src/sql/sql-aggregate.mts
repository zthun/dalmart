/** SQL functions that summarize a set of rows. */
export enum ZSqlAggregateKind {
  Count = "count",
}

/** A selectable aggregate that preserves its input reference for scope checks. */
export interface IZSqlAggregate<
  N extends string = string,
  A extends string = string,
> {
  readonly kind: ZSqlAggregateKind;
  readonly column: N;
  readonly alias: A;

  /** Returns the expression with a new result column name. */
  as<T extends string>(alias: T): IZSqlAggregate<N, T>;
}
