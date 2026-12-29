import type { InsertQueryBuilder, InsertResult } from "kysely";

import type { IZSqlCompilable } from "../sql/sql-compilable.mjs";
import type { ZSqlInsertValues } from "../sql/sql-expression.mjs";
import type { IZSqlInsertCompiler } from "../sql/sql-insert-compiler.mjs";

export class ZSqlInsertCompilerKysely<
  TSchema,
  TTable extends keyof TSchema,
> implements IZSqlInsertCompiler<TSchema, TTable> {
  public constructor(
    private readonly _kysely: InsertQueryBuilder<TSchema, TTable, InsertResult>,
  ) {}

  public values(rows: ZSqlInsertValues<TSchema, TTable>): IZSqlCompilable {
    return new ZSqlInsertCompilerKysely<TSchema, TTable>(
      this._kysely.values(rows),
    );
  }

  public compile() {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
