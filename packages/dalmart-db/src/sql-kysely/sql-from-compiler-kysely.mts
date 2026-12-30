import type { IZFilter, IZSort } from "@zthun/helpful-query";
import type { SelectExpression, SelectQueryBuilder } from "kysely";
import { castArray } from "lodash-es";

import type { IZSqlFromCompiler } from "../sql/sql-from-compiler.mjs";
import type { ZSqlSource } from "../sql/sql-source.mjs";
import { orderBySort } from "./order-by-sort.mjs";
import { whereFilter } from "./where-filter.mjs";

export function sourceName(source: ZSqlSource): string {
  if (typeof source === "string") {
    return source;
  }

  const { name, alias } = source;
  return alias == null || alias === name ? name : `${name} as ${alias}`;
}

export class ZSqlFromCompilerKysely<S> implements IZSqlFromCompiler<S> {
  public constructor(
    private readonly _kysely: SelectQueryBuilder<S, any, any>,
  ) {}

  public select(columns: ZSqlSource | ZSqlSource[]): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely(
      columns === "*"
        ? this._kysely.selectAll()
        : this._kysely.select(
            castArray(columns).map(sourceName) as SelectExpression<S, any>[],
          ),
    );
  }

  public filter(filter: IZFilter): IZSqlFromCompiler<S> {
    const where = this._kysely.where((eb) => whereFilter(eb, filter));
    return new ZSqlFromCompilerKysely(where);
  }

  public limit(size?: bigint | number) {
    return new ZSqlFromCompilerKysely(
      size == null ? this._kysely.clearLimit() : this._kysely.limit(size),
    );
  }

  public offset(rows?: bigint | number) {
    return new ZSqlFromCompilerKysely(
      rows == null ? this._kysely.clearOffset() : this._kysely.offset(rows),
    );
  }

  public sort(sort: IZSort[]): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely(orderBySort(this._kysely, sort));
  }

  public compile() {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
