import type { IZSqlCompilable } from "./sql-compilable.mjs";
import type { ZSqlInsertValues } from "./sql-expression.mjs";

export interface IZSqlInsertCompiler<TSchema, TTable extends keyof TSchema> {
  values(rows: ZSqlInsertValues<TSchema, TTable>): IZSqlCompilable;
}
