import type { InsertQueryBuilder, InsertResult } from "kysely";

import type { ZDatabaseRow } from "../database/database-relational.mjs";
import type { IZSqlCompiled } from "../sql/sql-compilable.mjs";
import type {
  IZSqlInsertCompiler,
  ZSqlInsertRow,
  ZSqlInsertRows,
} from "../sql/sql-insert-compiler.mjs";

export class ZSqlInsertCompilerKysely<R> implements IZSqlInsertCompiler<R> {
  public constructor(
    private readonly _kysely: InsertQueryBuilder<
      ZDatabaseRow,
      string,
      InsertResult
    >,
  ) {}

  public values(
    rows: ZSqlInsertRow<R> | ZSqlInsertRows<R>,
  ): IZSqlInsertCompiler<R> {
    return new ZSqlInsertCompilerKysely<R>(this._kysely.values(rows));
  }

  public compile(): IZSqlCompiled {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
