import type { InsertObject, SelectExpression } from "kysely";

export type ZSqlTableExpression<TSchema> = keyof TSchema & string;

export type ZSqlSelectExpression<TSchema, TTable extends keyof TSchema> =
  | "*"
  | SelectExpression<TSchema, TTable>
  | readonly SelectExpression<TSchema, TTable>[];

export type ZSqlInsertValues<TSchema, TTable extends keyof TSchema> =
  InsertObject<TSchema, TTable> | readonly InsertObject<TSchema, TTable>[];
