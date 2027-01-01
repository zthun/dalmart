import type { AggregateFunctionBuilder, ExpressionBuilder } from "kysely";

import type { ZDatabaseRow } from "../database/database-relational.mjs";
import type { IZSqlAggregate } from "../sql/sql-aggregate.mjs";
import { ZSqlAggregateKind } from "../sql/sql-aggregate.mjs";
import type { ZSqlSource } from "../sql/sql-source.mjs";
import { sourceName } from "../sql/sql-source.mjs";

/** Builds the aggregate before the selection assigns its output alias. */
type ZAggregateStrategy = (
  eb: ExpressionBuilder<ZDatabaseRow, string>,
  column: string,
) => AggregateFunctionBuilder<ZDatabaseRow, string, unknown>;

const AggregateStrategies: Record<ZSqlAggregateKind, ZAggregateStrategy> = {
  [ZSqlAggregateKind.Count]: (eb, column) =>
    column === "*" ? eb.fn.countAll() : eb.fn.count(column),
};

/**
 * Translates a scoped selection into a Kysely column or aliased aggregate.
 *
 * @param eb -
 *        Expression builder for the current SELECT.
 * @param expression -
 *        A column or aggregate checked against the visible sources.
 *
 * @returns
 *        A formatted column reference or an aggregate with its result alias.
 */
export function selectExpression(
  eb: ExpressionBuilder<ZDatabaseRow, string>,
  expression: ZSqlSource | IZSqlAggregate,
) {
  if (typeof expression === "string" || !("kind" in expression)) {
    return sourceName(expression);
  }

  const { kind, column, alias } = expression;
  return AggregateStrategies[kind](eb, column).as(alias);
}
