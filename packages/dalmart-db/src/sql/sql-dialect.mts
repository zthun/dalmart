import type { IZSqlFromCompiler } from "./sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "./sql-insert-compiler.mjs";
import type { ZSqlTable } from "./sql-table.mjs";

export interface IZSqlDialect<S> {
  from(table: ZSqlTable): IZSqlFromCompiler<S>;
  insert(table: string): IZSqlInsertCompiler;
}
