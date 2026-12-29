import { firstDefined } from "@zthun/helpful-fn";
import type {
  IZFilter,
  IZFilterBinary,
  IZFilterCollection,
  IZFilterUnary,
} from "@zthun/helpful-query";
import {
  isBinaryFilter,
  isCollectionFilter,
  isUnaryFilter,
  ZOperatorBinary,
  ZOperatorCollection,
  ZOperatorUnary,
} from "@zthun/helpful-query";
import type { ComparisonOperatorExpression, SelectQueryBuilder } from "kysely";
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

function whereFilterBinary<S, T extends keyof S>(
  kysely: SelectQueryBuilder<S, T, unknown>,
  filter: IZFilterBinary,
): SelectQueryBuilder<S, T, unknown> {
  const { subject, operator, value } = filter;

  const mapping = firstDefined(identity, BinaryValueMap[operator]);

  return kysely.where(
    subject as keyof S[T] & string,
    BinaryOperatorMap[operator],
    mapping(value),
  );
}

function whereFilterCollection<S, T extends keyof S>(
  kysely: SelectQueryBuilder<S, T, unknown>,
  filter: IZFilterCollection,
): SelectQueryBuilder<S, T, unknown> {
  const { subject, operator, values } = filter;

  return kysely.where(
    subject as keyof S[T] & string,
    CollectionOperatorMap[operator],
    values,
  );
}

function whereFilterUnary<S, T extends keyof S>(
  kysely: SelectQueryBuilder<S, T, unknown>,
  filter: IZFilterUnary,
): SelectQueryBuilder<S, T, unknown> {
  const { subject, operator } = filter;

  return kysely.where(
    subject as keyof S[T] & string,
    UnaryOperatorMap[operator],
    null,
  );
}

/**
 * Applies a filter to a Kysely select query builder. Unsupported filters
 * leave the query unchanged.
 *
 * @param kysely -
 *        The query builder to filter.
 *
 * @param filter -
 *        The filter to apply.
 *
 * @returns
 *        The query builder with the filter applied.
 */
export function whereFilter<S, T extends keyof S>(
  kysely: SelectQueryBuilder<S, T, unknown>,
  filter: IZFilter,
): SelectQueryBuilder<S, T, unknown> {
  if (isBinaryFilter(filter)) {
    return whereFilterBinary(kysely, filter);
  }

  if (isCollectionFilter(filter)) {
    return whereFilterCollection(kysely, filter);
  }

  if (isUnaryFilter(filter)) {
    return whereFilterUnary(kysely, filter);
  }

  return kysely;
}
