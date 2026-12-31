import type { IZFilter, IZSort } from "@zthun/helpful-query";

import type { IZSqlCompilable } from "./sql-compilable.mjs";
import type { ZSqlSelection } from "./sql-scope.mjs";

export interface IZSqlFromCompiler<S> extends IZSqlCompilable {
  select<const T extends ZSqlSelection<S>>(columns: T): IZSqlFromCompiler<S>;
  filter(filter: IZFilter): IZSqlFromCompiler<S>;
  sort(sort: readonly IZSort[]): IZSqlFromCompiler<S>;
  limit(size?: number | bigint): IZSqlFromCompiler<S>;
  offset(rows?: number | bigint): IZSqlFromCompiler<S>;
}
