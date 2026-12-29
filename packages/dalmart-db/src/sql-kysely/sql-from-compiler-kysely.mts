/* eslint-disable @typescript-eslint/no-unused-vars */
import type { IZFilter, IZSort } from "@zthun/helpful-query";
import type { SelectQueryBuilder } from "kysely";

import type { ZSqlSelectExpression } from "../sql/sql-expression.mjs";
import type { IZSqlFromCompiler } from "../sql/sql-from-compiler.mjs";
import { whereTranslate } from "./where-translate.mjs";

export class ZSqlFromCompilerKysely<
  TSchema,
  TTable extends keyof TSchema,
> implements IZSqlFromCompiler<TSchema, TTable> {
  public constructor(
    private readonly _kysely: SelectQueryBuilder<TSchema, TTable, unknown>,
  ) {}

  public select(
    columns: ZSqlSelectExpression<TSchema, TTable>,
  ): IZSqlFromCompiler<TSchema, TTable> {
    if (columns === "*") {
      return new ZSqlFromCompilerKysely(this._kysely.selectAll());
    }

    const selections = Array.isArray(columns) ? columns : [columns];
    return new ZSqlFromCompilerKysely(this._kysely.select(selections));
  }

  public where(filter: IZFilter): IZSqlFromCompiler<TSchema, TTable> {
    return new ZSqlFromCompilerKysely(whereTranslate(this._kysely, filter));
  }

  public orderBy(sort: IZSort[]): IZSqlFromCompiler<TSchema, TTable> {
    throw new Error("Method not implemented.");
  }

  public compile() {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
