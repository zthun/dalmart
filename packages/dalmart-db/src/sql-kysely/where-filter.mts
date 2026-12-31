import { firstDefined } from "@zthun/helpful-fn";
import type { IZFilter } from "@zthun/helpful-query";
import {
  isBinaryFilter,
  isCollectionFilter,
  isLogicFilter,
  ZOperatorBinary,
  ZOperatorCollection,
  ZOperatorLogic,
  ZOperatorUnary,
} from "@zthun/helpful-query";
import type {
  ComparisonOperatorExpression,
  Expression,
  ExpressionBuilder,
  SqlBool,
} from "kysely";
import { identity } from "lodash-es";

/**
 * Maps each binary operator to its Kysely comparison operator expression.
 */
const BinaryOperatorMap: Record<ZOperatorBinary, ComparisonOperatorExpression> =
  {
    [ZOperatorBinary.Equal]: "=",
    [ZOperatorBinary.NotEqual]: "!=",
    [ZOperatorBinary.LessThanEqualTo]: "<=",
    [ZOperatorBinary.LessThan]: "<",
    [ZOperatorBinary.GreaterThanEqualTo]: ">=",
    [ZOperatorBinary.GreaterThan]: ">",
    [ZOperatorBinary.Like]: "like",
    [ZOperatorBinary.StartsWith]: "like",
    [ZOperatorBinary.EndsWith]: "like",
  };

/**
 * Maps each binary operator to a value transform. Pattern operators
 * (like, starts with, ends with) build their wildcard value here.
 */
const BinaryValueMap: Partial<Record<ZOperatorBinary, (v: any) => any>> = {
  [ZOperatorBinary.Like]: (v) => String(v),
  [ZOperatorBinary.StartsWith]: (v) => `${String(v)}%`,
  [ZOperatorBinary.EndsWith]: (v) => `%${String(v)}`,
};

const CollectionOperatorMap: Record<
  ZOperatorCollection,
  ComparisonOperatorExpression
> = {
  [ZOperatorCollection.In]: "in",
  [ZOperatorCollection.NotIn]: "not in",
};

const UnaryOperatorMap: Record<ZOperatorUnary, ComparisonOperatorExpression> = {
  [ZOperatorUnary.IsNull]: "is",
  [ZOperatorUnary.IsNotNull]: "is not",
};

/**
 * Translates a filter tree into a Kysely predicate.
 *
 * @typeParam S -
 *        The database schema of the expression builder.
 * @typeParam T -
 *        The table names visible to the predicate.
 *
 * @param eb -
 *        The expression builder for the current query.
 * @param filter -
 *        The comparison or logical group to translate.
 *
 * @returns
 *        A boolean expression for the WHERE clause.
 */
export function whereFilter<S, T extends keyof S>(
  eb: ExpressionBuilder<S, T>,
  filter: IZFilter,
): Expression<SqlBool> {
  if (isLogicFilter(filter)) {
    const clauses = filter.clauses.map((clause) => whereFilter(eb, clause));

    return filter.operator === ZOperatorLogic.And
      ? eb.and(clauses)
      : eb.or(clauses);
  }

  const column = filter.subject as keyof S[T] & string;

  if (isBinaryFilter(filter)) {
    const { operator, value } = filter;
    const mapping = firstDefined(identity, BinaryValueMap[operator]);
    return eb(column, BinaryOperatorMap[operator], mapping(value));
  }

  if (isCollectionFilter(filter)) {
    if (filter.values.length === 0) {
      // Kysely compiles empty OR to 1 = 0 and empty AND to 1 = 1.
      return filter.operator === ZOperatorCollection.In
        ? eb.or([])
        : eb.and([]);
    }

    return eb(column, CollectionOperatorMap[filter.operator], filter.values);
  }

  return eb(column, UnaryOperatorMap[filter.operator], null);
}
