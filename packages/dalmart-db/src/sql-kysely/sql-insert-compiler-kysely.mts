import type { InsertQueryBuilder } from "kysely";

import type { IZSqlCompilable } from "../sql/sql-compilable.mjs";
import type { IZSqlInsertCompiler } from "../sql/sql-insert-compiler.mjs";

export class ZSqlInsertCompilerKysely implements IZSqlInsertCompiler {
  public constructor(
    private readonly _kysely: InsertQueryBuilder<any, any, any>,
  ) {}

  public values(rows: any): IZSqlCompilable {
    return new ZSqlInsertCompilerKysely(this._kysely.values(rows));
  }

  public compile() {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
