import { firstDefined } from "@zthun/helpful-fn";
import type {
  IZFilter,
  IZFilterBinary,
  IZFilterCollection,
} from "@zthun/helpful-query";
import {
  isBinaryFilter,
  isCollectionFilter,
  ZOperatorBinary,
  ZOperatorCollection,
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

function whereBinaryTranslate<S, T extends keyof S>(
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

function whereCollectionTranslate<S, T extends keyof S>(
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

/**
 * Keep each guard paired with the action that accepts its narrowed filter.
 */
function createWhereTranslator<F extends IZFilter>(
  test: (filter: IZFilter) => filter is F,
  action: <S, T extends keyof S>(
    kysely: SelectQueryBuilder<S, T, unknown>,
    filter: F,
  ) => SelectQueryBuilder<S, T, unknown>,
) {
  return <S, T extends keyof S>(
    kysely: SelectQueryBuilder<S, T, unknown>,
    filter: IZFilter,
  ) => (test(filter) ? action(kysely, filter) : undefined);
}

const WhereTranslators = [
  createWhereTranslator(isBinaryFilter, whereBinaryTranslate),
  createWhereTranslator(isCollectionFilter, whereCollectionTranslate),
];

/**
 * Applies a filter to a Kysely select query builder. Filters that have no
 * registered translation are passed through unchanged.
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
export function whereTranslate<S, T extends keyof S>(
  kysely: SelectQueryBuilder<S, T, unknown>,
  filter: IZFilter,
): SelectQueryBuilder<S, T, unknown> {
  for (const translate of WhereTranslators) {
    const query = translate(kysely, filter);
    if (query) {
      return query;
    }
  }

  return kysely;
}
