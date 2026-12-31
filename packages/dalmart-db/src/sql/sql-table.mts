import type { ZSqlAlias, ZSqlSource } from "./sql-source.mjs";

/**
 * A column qualified by a source's visible name.
 *
 * @typeParam T -
 *        The source whose alias or name prefixes the column.
 */
type ZReference<T> = `${ZSqlAlias<T>}.${string}`;

/**
 * Rejects a new source whose visible name is already in scope.
 *
 * @typeParam S -
 *        The union of sources already in the FROM clause.
 * @typeParam N -
 *        The candidate source to check for a naming conflict.
 */
type ZNewSource<S, N> =
  string extends ZSqlAlias<S>
    ? N
    : ZSqlAlias<N> extends ZSqlAlias<S>
      ? never
      : N;

/**
 * Joins an existing source to a new one by equality, in either operand order.
 *
 * @typeParam S -
 *        The sources already in scope.
 * @typeParam C -
 *        The qualified columns referenced by earlier joins.
 * @typeParam N -
 *        The source introduced by a call to the join function.
 * @typeParam O -
 *        The pair of qualified columns compared by that call.
 *
 * @param source -
 *        The table or aliased source to join.
 * @param on -
 *        Two qualified column references, one from each side of the join.
 *
 * @returns
 *        The same table expression with the join appended and the new
 *        source available to subsequent joins.
 */
type ZJoin<S extends ZSqlSource, C extends string> = <
  N extends ZSqlSource,
  const O extends
    | [left: ZReference<S>, right: ZReference<N>]
    | [left: ZReference<N>, right: ZReference<S>],
>(
  source: N & ZNewSource<S, NoInfer<N>>,
  ...on: O
) => IZSqlTable<S | N, C | O[number]>;

/** How a joined table contributes rows to the result. */
export enum ZSqlTableJoinKind {
  Left = "left",
  Right = "right",
  Inner = "inner",
  Cross = "cross",
  Full = "full",
}

/**
 * A mutable FROM clause. Chain joins to retain their source and column types.
 * Each equality join takes a source and two qualified column references.
 *
 * @typeParam S -
 *        The union of the starting source and all joined sources.
 * @typeParam C -
 *        The qualified join operands to check when the dialect sees the schema.
 */
export interface IZSqlTable<
  S extends ZSqlSource = ZSqlSource,
  C extends string = string extends S ? string : never,
> {
  /** The starting table of the FROM clause. */
  readonly source: S;

  /** Joins in the order they were added. */
  readonly joins: {
    /** Table introduced by this join. */
    source: S;
    /** Rule for combining rows. */
    kind: ZSqlTableJoinKind;
    /** First equality operand, or an empty string for a cross join. */
    left: C | "";
    /** Second equality operand, or an empty string for a cross join. */
    right: C | "";
  }[];

  /**
   * Keeps every row from the existing tables, including unmatched rows.
   *
   * @returns
   *        This table expression with the left join appended.
   */
  left: ZJoin<S, C>;

  /**
   * Keeps every row from the new table, including unmatched rows.
   *
   * @returns
   *        This table expression with the right join appended.
   */
  right: ZJoin<S, C>;

  /**
   * Keeps only pairs with equal join columns.
   *
   * @returns
   *        This table expression with the inner join appended.
   */
  inner: ZJoin<S, C>;

  /**
   * Pairs every existing row with every row of another table.
   *
   * @typeParam Next -
   *        The source added to the query scope by the cross join.
   *
   * @param source -
   *        A table with a name or alias distinct from those already in scope.
   *
   * @returns
   *        This table expression with the new source in scope.
   */
  cross<Next extends ZSqlSource>(
    source: Next & ZNewSource<S, NoInfer<Next>>,
  ): IZSqlTable<S | Next, C>;

  /**
   * Keeps matching pairs and unmatched rows from both sides.
   *
   * @returns
   *        This table expression with the full join appended.
   */
  full: ZJoin<S, C>;
}

/** A single source or a FROM clause with joins. */
export type ZSqlTable = ZSqlSource | IZSqlTable;
