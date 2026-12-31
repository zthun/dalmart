import type { IZFilter, IZSort } from "@zthun/helpful-query";

import type { IZSqlCompilable } from "./sql-compilable.mjs";
import type { ZKeysOfUnion, ZSqlKey } from "./sql-key.mjs";
import type { ZSqlSource } from "./sql-source.mjs";

/**
 * Column references prefixed by a visible table name or alias.
 *
 * @typeParam S -
 *        The map of visible table names and aliases to row types.
 */
export type ZQualified<S> = {
  [K in ZSqlKey<S>]: `${K}.${ZSqlKey<S[K]>}`;
}[ZSqlKey<S>];

/**
 * Bare column names that occur in exactly one visible table.
 *
 * @typeParam S -
 *        The query scope whose rows are checked for overlapping names.
 */
export type ZUnqualified<S> = {
  [K in ZSqlKey<S>]: Exclude<
    ZSqlKey<S[K]>,
    ZKeysOfUnion<S[Exclude<ZSqlKey<S>, K>]>
  >;
}[ZSqlKey<S>];

/** Selects every column from every visible table. */
export type ZSqlColumnStar = "*";

/**
 * A column reference with an optional output alias.
 *
 * @typeParam S -
 *        The query scope that determines which references are unambiguous.
 */
export type ZSqlColumn<S> = ZSqlSource<ZQualified<S> | ZUnqualified<S>>;

/**
 * Column references in result order.
 *
 * @typeParam S -
 *        The query scope shared by all selected columns.
 */
export type ZSqlColumns<S> = readonly ZSqlColumn<S>[];

/**
 * A wildcard, one column, or a list of columns for a SELECT.
 *
 * @typeParam S -
 *        The visible tables and aliases from which columns can be selected.
 */
export type ZSqlSelect<S> = ZSqlColumnStar | ZSqlColumn<S> | ZSqlColumns<S>;

/**
 * Builds a SELECT. Chain the returned compiler after each call.
 *
 * @typeParam S -
 *        A map of visible table names and aliases to their row types.
 */
export interface IZSqlFromCompiler<S> extends IZSqlCompilable {
  /**
   * Adds columns to the result.
   *
   * @typeParam T -
   *        The inferred wildcard, column reference, or tuple of references.
   *
   * @param columns -
   *        `*`, a column, or a list. Qualify ambiguous names with a table or alias.
   */
  select<const T extends ZSqlSelect<S>>(columns: T): IZSqlFromCompiler<S>;
  /**
   * Restricts the rows returned by the query.
   *
   * @param filter -
   *        A predicate from `@zthun/helpful-query` using visible column names.
   */
  filter(filter: IZFilter): IZSqlFromCompiler<S>;
  /**
   * Appends ordering criteria.
   *
   * @param sort -
   *        Sort keys in priority order. Later keys break ties.
   */
  sort(sort: readonly IZSort[]): IZSqlFromCompiler<S>;
  /**
   * Caps the number of rows returned.
   *
   * @param size -
   *        Maximum row count. Omit to clear the limit.
   */
  limit(size?: number | bigint): IZSqlFromCompiler<S>;
  /**
   * Skips rows before returning results.
   *
   * @param rows -
   *        Number of rows to skip. Omit to clear the offset.
   */
  offset(rows?: number | bigint): IZSqlFromCompiler<S>;
}
