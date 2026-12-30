import type { Kysely } from "kysely";

import type { ZDatabaseRow } from "../database/database-relational.mjs";
import type { IZSqlDialect } from "../sql/sql-dialect.mjs";
import type { IZSqlFromCompiler } from "../sql/sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "../sql/sql-insert-compiler.mjs";
import type { ZSqlTable } from "../sql/sql-table.mjs";
import { ZSqlTableJoinKind } from "../sql/sql-table.mjs";
import {
  sourceName,
  ZSqlFromCompilerKysely,
} from "./sql-from-compiler-kysely.mjs";
import { ZSqlInsertCompilerKysely } from "./sql-insert-compiler-kysely.mjs";

export class ZSqlDialectKysely<S> implements IZSqlDialect<S> {
  public constructor(private readonly _kysely: Kysely<S>) {}

  public from(table: ZSqlTable): IZSqlFromCompiler<S> {
    const db = this._kysely as Kysely<ZDatabaseRow>;

    const { source, joins } =
      typeof table !== "string" && "joins" in table
        ? table
        : { source: table, joins: [] };
    let query = db.selectFrom(sourceName(source));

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
        case ZSqlTableJoinKind.Inner:
          query = query.innerJoin(joined, left, right);
          break;
        case ZSqlTableJoinKind.Cross:
          query = query.crossJoin(joined);
          break;
        case ZSqlTableJoinKind.Full:
          query = query.fullJoin(joined, left, right);
          break;
      }
    }

    return new ZSqlFromCompilerKysely(query);
  }

  public insert(table: string): IZSqlInsertCompiler {
    return new ZSqlInsertCompilerKysely(this._kysely.insertInto(table as any));
  }
}
