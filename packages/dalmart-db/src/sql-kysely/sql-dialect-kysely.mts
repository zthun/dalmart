import type { Kysely } from "kysely";

import type { IZSqlDialect } from "../sql/sql-dialect.mjs";
import type { ZSqlTableExpression } from "../sql/sql-expression.mjs";
import type { IZSqlFrom } from "../sql/sql-from.mjs";
import type { IZSqlInsert } from "../sql/sql-insert.mjs";
import { ZSqlFromKysely } from "./sql-from-kysely.mjs";

export class ZSqlDialectKysely<TSchema = any> implements IZSqlDialect<TSchema> {
  public constructor(private _kysely: Kysely<TSchema>) {}

  public from(table: ZSqlTableExpression<TSchema>): IZSqlFrom<TSchema> {
    return new ZSqlFromKysely(this._kysely.selectFrom(table));
  }

  public insert(table: keyof TSchema & string): IZSqlInsert<TSchema> {
    return new ZSqlInsertKysely(this._kysely.insertInto(table));
  }
}
