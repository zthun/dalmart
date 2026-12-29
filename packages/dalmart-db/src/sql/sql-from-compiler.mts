import type { IZFilter, IZSort } from "@zthun/helpful-query";

import type { IZSqlCompilable } from "./sql-compilable.mjs";
import type { ZSqlSelectExpression } from "./sql-expression.mjs";

export interface IZSqlFromCompiler<
  TSchema,
  TTable extends keyof TSchema,
> extends IZSqlCompilable {
  select(
    columns: ZSqlSelectExpression<TSchema, TTable>,
  ): IZSqlFromCompiler<TSchema, TTable>;

  where(filter: IZFilter): IZSqlFromCompiler<TSchema, TTable>;

  orderBy(sort: IZSort[]): IZSqlFromCompiler<TSchema, TTable>;
}
