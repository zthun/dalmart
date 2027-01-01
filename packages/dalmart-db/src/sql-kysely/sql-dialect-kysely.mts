import type { Kysely, SelectQueryBuilder } from "kysely";

import type { ZDatabaseRow } from "../database/database-relational.mjs";
import type {
  IZSqlDialect,
  ZSqlFrom,
  ZSqlScope,
  ZSqlValidateFrom,
} from "../sql/sql-dialect.mjs";
import type { IZSqlFromCompiler } from "../sql/sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "../sql/sql-insert-compiler.mjs";
import type { IZTableJoin } from "../sql/sql-join.mjs";
import { ZSqlTableJoinKind } from "../sql/sql-join.mjs";
import type { ZSqlKey } from "../sql/sql-key.mjs";
import { sourceName } from "../sql/sql-source.mjs";
import { ZSqlFromCompilerKysely } from "./sql-from-compiler-kysely.mjs";
import { ZSqlInsertCompilerKysely } from "./sql-insert-compiler-kysely.mjs";

const ZJoinStrategies: Record<
  ZSqlTableJoinKind,
  (
    q: SelectQueryBuilder<ZDatabaseRow, string, any>,
    t: string,
    j: Pick<IZTableJoin, "left" | "right">,
  ) => SelectQueryBuilder<ZDatabaseRow, string, any>
> = {
  [ZSqlTableJoinKind.Left]: (q, t, j) => q.leftJoin(t, j.left, j.right),
  [ZSqlTableJoinKind.Right]: (q, t, j) => q.rightJoin(t, j.left, j.right),
  [ZSqlTableJoinKind.Inner]: (q, t, j) => q.innerJoin(t, j.left, j.right),
  [ZSqlTableJoinKind.Cross]: (q, t) => q.crossJoin(t),
  [ZSqlTableJoinKind.Full]: (q, t, j) => q.fullJoin(t, j.left, j.right),
};

/**
 * Compiles Dalmart SELECT and INSERT statements using a Kysely dialect.
 *
 * @typeParam S -
 *        The table-to-row map shared by Dalmart and the Kysely instance.
 */
export class ZSqlDialectKysely<S> implements IZSqlDialect<S> {
  private readonly _kysely: Kysely<ZDatabaseRow>;

  /**
   * Initializes a new instance of this object.
   *
   * @param kysely -
   *        The Kysely instance that supplies SQL syntax and placeholder style.
   */
  public constructor(kysely: Kysely<S>) {
    // Dalmart validates names at the public boundary. Kysely receives the
    // runtime strings after sources and aliases have been resolved.
    this._kysely = kysely as Kysely<ZDatabaseRow>;
  }

  /** {@inheritDoc IZSqlDialect.from} */
  public from<T extends ZSqlFrom<S>>(
    table: T & ZSqlValidateFrom<S, NoInfer<T>>,
  ): IZSqlFromCompiler<ZSqlScope<S, T>> {
    const { source, joins } =
      typeof table === "object" && "joins" in table
        ? table
        : { source: table, joins: [] };

    let query = this._kysely.selectFrom(sourceName(source));

    for (const { kind, source, ...j } of joins) {
      query = ZJoinStrategies[kind](query, sourceName(source), j);
    }

    return new ZSqlFromCompilerKysely<ZSqlScope<S, T>>(query);
  }

  /** {@inheritDoc IZSqlDialect.insert} */
  public insert<T extends ZSqlKey<S>>(table: T): IZSqlInsertCompiler<S[T]> {
    const insert = this._kysely.insertInto<string>(table);
    return new ZSqlInsertCompilerKysely<S[T]>(insert);
  }
}
