import type { IZFilter, IZSort } from "@zthun/helpful-query";
import type { SelectQueryBuilder } from "kysely";
import { castArray } from "lodash-es";

import type { ZSqlSelectExpression } from "../sql/sql-expression.mjs";
import type { IZSqlFromCompiler } from "../sql/sql-from-compiler.mjs";
import { orderBySort } from "./order-by-sort.mjs";
import { whereFilter } from "./where-filter.mjs";

export class ZSqlFromCompilerKysely<
  TSchema,
  TTable extends keyof TSchema,
> implements IZSqlFromCompiler<TSchema, TTable> {
  public constructor(
    private readonly _kysely: SelectQueryBuilder<TSchema, TTable, unknown>,
  ) {}

  public select(
    columns: ZSqlSelectExpression<TSchema, TTable>,
  ): IZSqlFromCompiler<TSchema, TTable> {
    return new ZSqlFromCompilerKysely(
      columns === "*"
        ? this._kysely.selectAll()
        : this._kysely.select(castArray(columns)),
    );
  }

  public filter(filter: IZFilter): IZSqlFromCompiler<TSchema, TTable> {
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

  public sort(sort: IZSort[]): IZSqlFromCompiler<TSchema, TTable> {
    return new ZSqlFromCompilerKysely(orderBySort(this._kysely, sort));
  }

  public compile() {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
