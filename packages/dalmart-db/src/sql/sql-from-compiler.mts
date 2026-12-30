import type { IZFilter, IZSort } from "@zthun/helpful-query";

import type { IZSqlCompilable } from "./sql-compilable.mjs";
import type { ZSqlSource } from "./sql-source.mjs";

export interface IZSqlFromCompiler<S> extends IZSqlCompilable {
  select(columns: ZSqlSource | ZSqlSource[]): IZSqlFromCompiler<S>;
  filter(filter: IZFilter): IZSqlFromCompiler<S>;
  sort(sort: IZSort[]): IZSqlFromCompiler<S>;
  limit(size?: number | bigint): IZSqlFromCompiler<S>;
  offset(rows?: number | bigint): IZSqlFromCompiler<S>;
}
