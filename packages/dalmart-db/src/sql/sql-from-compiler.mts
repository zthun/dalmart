import type { IZFilter, IZSort } from "@zthun/helpful-query";

import type { IZSqlAggregate } from "./sql-aggregate.mjs";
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
 * A column reference or aggregate with an optional output alias.
 *
 * @typeParam S -
 *        The query scope that determines which references are unambiguous.
 */
export type ZSqlColumn<S> =
  | ZSqlSource<ZQualified<S> | ZUnqualified<S>>
  | IZSqlAggregate<ZQualified<S> | ZUnqualified<S> | ZSqlColumnStar>;

/**
 * Selected expressions in result order.
 *
 * @typeParam S -
 *        The query scope shared by all selected columns.
 */
export type ZSqlColumns<S> = readonly ZSqlColumn<S>[];

/**
 * A wildcard, one expression, or a list of expressions for a SELECT.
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
   * Adds columns or aggregates to the result. To count matches, select
   * `ZSql.count()` on a filtered query before adding columns or pagination.
   *
   * @typeParam T -
   *        The inferred wildcard, expression, or tuple of expressions.
   *
   * @param columns -
   *        `*`, a column, an aggregate, or a list of expressions.
   *        Qualify ambiguous names with a table or alias.
   *
   * @returns
   *        A new compiler with the requested columns added to the selection.
   */
  select<const T extends ZSqlSelect<S>>(columns: T): IZSqlFromCompiler<S>;

  /**
   * Restricts the rows returned by the query.
   *
   * @param filter -
   *        A predicate from `@zthun/helpful-query` using visible column names.
   *        Omit or pass `undefined` to clear all filters.
   *
   * @returns
   *        A new compiler with the predicate added to the existing filters,
   *        or with all filters removed if no predicate was supplied.
   */
  filter(filter?: IZFilter): IZSqlFromCompiler<S>;

  /**
   * Appends ordering criteria.
   *
   * @param sort -
   *        Sort keys in priority order. Later keys break ties.
   *        Omit or pass `undefined` to clear all ordering.
   *
   * @returns
   *        A new compiler with the sort keys appended, or with all ordering
   *        removed if no criteria were supplied.
   */
  sort(sort?: readonly IZSort[]): IZSqlFromCompiler<S>;

  /**
   * Replaces any previous pagination with a one-based page of results.
   *
   * @param page -
   *        Page number. Defaults to 1. Values below one select the first page.
   * @param size -
   *        Rows per page. Defaults to `Infinity`. Zero returns no rows.
   *        A negative or non-finite size clears pagination on page one
   *        and returns no rows thereafter.
   *
   * @returns
   *        A new compiler for the requested page. Calling `page()` returns
   *        a compiler without a limit or offset.
   */
  page(page?: number | bigint, size?: number | bigint): IZSqlFromCompiler<S>;
}
