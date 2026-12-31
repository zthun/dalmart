import type { Kysely } from "kysely";

import type { ZDatabaseRow } from "../database/database-relational.mjs";
import type {
  IZSqlDialect,
  ZSqlFrom,
  ZSqlScope,
  ZSqlValidateFrom,
} from "../sql/sql-dialect.mjs";
import type { IZSqlFromCompiler } from "../sql/sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "../sql/sql-insert-compiler.mjs";
import type { ZSqlKey } from "../sql/sql-key.mjs";
import { sourceName } from "../sql/sql-source.mjs";
import { ZSqlTableJoinKind } from "../sql/sql-table.mjs";
import { ZSqlFromCompilerKysely } from "./sql-from-compiler-kysely.mjs";
import { ZSqlInsertCompilerKysely } from "./sql-insert-compiler-kysely.mjs";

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

    for (const join of joins) {
      const joined = sourceName(join.source);
      const { kind, left, right } = join;
      switch (kind) {
        case ZSqlTableJoinKind.Left:
          query = query.leftJoin(joined, left, right);
          break;
        case ZSqlTableJoinKind.Right:
          query = query.rightJoin(joined, left, right);
          break;
        case ZSqlTableJoinKind.Cross:
          query = query.crossJoin(joined);
          break;
        case ZSqlTableJoinKind.Full:
          query = query.fullJoin(joined, left, right);
          break;
        default:
          query = query.innerJoin(joined, left, right);
          break;
      }
    }

    return new ZSqlFromCompilerKysely<ZSqlScope<S, T>>(query);
  }

  /** {@inheritDoc IZSqlDialect.insert} */
  public insert<T extends ZSqlKey<S>>(table: T): IZSqlInsertCompiler<S[T]> {
    const insert = this._kysely.insertInto<string>(table);
    return new ZSqlInsertCompilerKysely<S[T]>(insert);
  }
}
