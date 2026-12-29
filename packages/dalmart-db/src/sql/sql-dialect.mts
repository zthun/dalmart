import type { ZSqlTableExpression } from "./sql-expression.mjs";
import type { IZSqlFromCompiler } from "./sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "./sql-insert-compiler.mjs";

export interface IZSqlDialect<TSchema> {
  from<TTable extends ZSqlTableExpression<TSchema>>(
    table: TTable,
  ): IZSqlFromCompiler<TSchema, TTable>;

  insert<TTable extends ZSqlTableExpression<TSchema>>(
    table: TTable,
  ): IZSqlInsertCompiler<TSchema, TTable>;
}
