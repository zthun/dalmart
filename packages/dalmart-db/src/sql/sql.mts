import type { ZMutable } from "@zthun/helpful-fn";

import type { IZSqlAggregate } from "./sql-aggregate.mjs";
import { ZSqlAggregateKind } from "./sql-aggregate.mjs";
import { ZSqlTableJoinKind } from "./sql-join.mjs";
import type { IZSqlSource, ZSqlSource } from "./sql-source.mjs";
import type { IZSqlTable } from "./sql-table.mjs";

/**
 * Creates a reference that can be aliased with `as`.
 *
 * @typeParam N -
 *        The literal name retained for schema checks after aliasing.
 *
 * @param name -
 *        Table name or column reference, such as `pokemon` or `p.name`.
 *
 * @returns
 *        A new source without an alias.
 */
function source<N extends string>(name: N): IZSqlSource<N, undefined> {
  function as<A extends string | undefined = undefined>(
    this: ZMutable<IZSqlSource<N>>,
    alias?: A,
  ): IZSqlSource<N, A> {
    this.alias = alias;

    if (this.alias == null) {
      delete this.alias;
    }

    return this as IZSqlSource<N, A>;
  }

  return { name, as };
}

function join(kind: ZSqlTableJoinKind) {
  return function (
    this: IZSqlTable,
    source: ZSqlSource,
    left: string,
    right: string,
  ) {
    this.joins.push({ source, kind, left, right });
    return this;
  };
}

function joinNoOn(kind: ZSqlTableJoinKind) {
  return function (this: IZSqlTable, source: ZSqlSource) {
    const left = "";
    const right = "";
    this.joins.push({ source, kind, left, right });
    return this;
  };
}

/**
 * Starts a FROM clause for use with a dialect's `from` method.
 *
 * @typeParam T -
 *        The initial source, including its alias if one was assigned.
 *
 * @param source -
 *        The first table name or aliased source.
 *
 * @returns
 *        A mutable table expression with no joins.
 */
function table<T extends ZSqlSource>(source: T): IZSqlTable<T>;
function table(source: ZSqlSource): IZSqlTable {
  return {
    source,
    joins: [],
    left: join(ZSqlTableJoinKind.Left),
    right: join(ZSqlTableJoinKind.Right),
    cross: joinNoOn(ZSqlTableJoinKind.Cross),
    inner: join(ZSqlTableJoinKind.Inner),
    full: join(ZSqlTableJoinKind.Full),
  };
}

function aggregate<N extends string, A extends string>(
  kind: ZSqlAggregateKind,
  column: N,
  alias: A,
): IZSqlAggregate<N, A> {
  return {
    kind,
    column,
    alias,
    as: (name) => aggregate(kind, column, name),
  };
}

/**
 * Counts all rows after joins and filters, including rows with null values.
 *
 * @returns
 *        A `COUNT(*)` expression labeled `count`. SQLite and PostgreSQL
 *        return the value as a `bigint`.
 */
function count(): IZSqlAggregate<"*", "count">;
/**
 * Counts non-null values, including duplicates and empty strings.
 *
 * @param column -
 *        A visible column reference, qualified if ambiguous, or `*` to
 *        count all rows.
 *
 * @returns
 *        A count expression labeled `count` unless renamed with `as`.
 *
 * @example
 *
 * ```ts
 * dialect.from("pokemon").select([
 *   ZSql.count().as("total"),
 *   ZSql.count("nickname").as("named"),
 * ]);
 * ```
 */
function count<N extends string>(column: N): IZSqlAggregate<N, "count">;
function count(column = "*"): IZSqlAggregate {
  return aggregate(ZSqlAggregateKind.Count, column, "count");
}

/**
 * Creates aliased sources, joined tables, and aggregates for SQL queries.
 *
 * @example
 *
 * ```ts
 * const tables = ZSql.table(ZSql.source("pokemon").as("p"))
 *   .inner("pokemon_types", "p.id", "pokemon_types.pokemon_id");
 * ```
 */
export const ZSql = { source, table, count } as const;
