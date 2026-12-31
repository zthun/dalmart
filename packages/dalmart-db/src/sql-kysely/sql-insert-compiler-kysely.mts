import type { InsertQueryBuilder, InsertResult } from "kysely";

import type { ZDatabaseRow } from "../database/database-relational.mjs";
import type { IZSqlCompiled } from "../sql/sql-compilable.mjs";
import type {
  IZSqlInsertCompiler,
  ZSqlInsertRow,
  ZSqlInsertRows,
} from "../sql/sql-insert-compiler.mjs";

/**
 * Compiles single-row and batch inserts with Kysely.
 *
 * @typeParam R -
 *        The destination table's row type before optional fields are omitted.
 */
export class ZSqlInsertCompilerKysely<R> implements IZSqlInsertCompiler<R> {
  /**
   * Initializes a new instance of this object.
   *
   * @param _kysely -
   *        The INSERT builder for the destination table.
   */
  public constructor(
    private readonly _kysely: InsertQueryBuilder<
      ZDatabaseRow,
      string,
      InsertResult
    >,
  ) {}

  /** {@inheritDoc IZSqlInsertCompiler.values} */
  public values(
    rows: ZSqlInsertRow<R> | ZSqlInsertRows<R>,
  ): IZSqlInsertCompiler<R> {
    return new ZSqlInsertCompilerKysely<R>(this._kysely.values(rows));
  }

  /** {@inheritDoc IZSqlCompilable.compile} */
  public compile(): IZSqlCompiled {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
