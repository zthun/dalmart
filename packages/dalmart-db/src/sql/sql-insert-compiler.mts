import type { IZSqlCompilable } from "./sql-compilable.mjs";

export interface IZSqlInsertCompiler {
  values(rows: any): IZSqlCompilable;
}
