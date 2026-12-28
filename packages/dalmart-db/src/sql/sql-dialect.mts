import type { ZSqlTableExpression } from "./sql-expression.mjs";
import type { IZSqlFrom } from "./sql-from.mjs";
import type { IZSqlInsert } from "./sql-insert.mjs";

export interface IZSqlDialect<TSchema> {
  from<TTable extends keyof TSchema>(
    table: ZSqlTableExpression<TSchema, TTable>,
  ): IZSqlFrom<TSchema>;

  insert<TTable extends keyof TSchema>(
    table: ZSqlTableExpression<TSchema, TTable>,
  ): IZSqlInsert<TSchema>;
}
