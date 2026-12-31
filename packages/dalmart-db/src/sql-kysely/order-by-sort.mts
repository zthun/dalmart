import type { IZSort } from "@zthun/helpful-query";
import type { SelectQueryBuilder } from "kysely";

/**
 * Appends ordering criteria to a Kysely SELECT.
 *
 * @typeParam S -
 *        The database schema of the query.
 * @typeParam T -
 *        The table names visible to the query.
 * @typeParam O -
 *        The result row type preserved by sorting.
 *
 * @param query -
 *        The SELECT builder to extend.
 * @param sort -
 *        Criteria in priority order; empty subjects are skipped.
 *
 * @returns
 *        The builder with the requested ordering.
 */
export function orderBySort<S, T extends keyof S, O>(
  query: SelectQueryBuilder<S, T, O>,
  sort: readonly IZSort[],
): SelectQueryBuilder<S, T, O> {
  for (const { subject, direction } of sort) {
    query = subject
      ? query.orderBy(subject as keyof S[T] & string, direction)
      : query;
  }

  return query;
}
