import type { Kysely, SelectQueryBuilder } from "kysely";

import type { IZSqlDialect } from "../sql/sql-dialect.mjs";
import type { ZSqlTableExpression } from "../sql/sql-expression.mjs";
import type { IZSqlFromCompiler } from "../sql/sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "../sql/sql-insert-compiler.mjs";
import { ZSqlFromCompilerKysely } from "./sql-from-compiler-kysely.mjs";
import { ZSqlInsertCompilerKysely } from "./sql-insert-compiler-kysely.mjs";

export class ZSqlDialectKysely<TSchema> implements IZSqlDialect<TSchema> {
  public constructor(private readonly _kysely: Kysely<TSchema>) {}

  public from<TTable extends ZSqlTableExpression<TSchema>>(
    table: TTable,
  ): IZSqlFromCompiler<TSchema, TTable> {
    // A schema key keeps the original table scope; Kysely also models aliases.
    const query = this._kysely.selectFrom(table) as SelectQueryBuilder<
      TSchema,
      TTable,
      unknown
    >;

    return new ZSqlFromCompilerKysely(query);
  }

  public insert<TTable extends ZSqlTableExpression<TSchema>>(
    table: TTable,
  ): IZSqlInsertCompiler<TSchema, TTable> {
    return new ZSqlInsertCompilerKysely(this._kysely.insertInto(table));
  }
}
