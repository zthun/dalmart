import type { IZSort } from "@zthun/helpful-query";
import type { SelectQueryBuilder } from "kysely";

export function orderBySort<S, T extends keyof S, O>(
  query: SelectQueryBuilder<S, T, O>,
  sort: readonly IZSort[],
): SelectQueryBuilder<S, T, O> {
  for (const { subject, direction } of sort) {
    if (subject) {
      query = query.orderBy(subject as keyof S[T] & string, direction);
    }
  }

  return query;
}
