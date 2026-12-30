import type { ZMutable } from "@zthun/helpful-fn";

import type { IZSqlSource, ZSqlSource } from "./sql-source.mjs";
import type { IZSqlTable } from "./sql-table.mjs";
import { ZSqlTableJoinKind } from "./sql-table.mjs";

function source(name: string): IZSqlSource {
  function as(this: ZMutable<IZSqlSource>, alias?: string): IZSqlSource {
    this.alias = alias;

    if (this.alias == null) {
      delete this.alias;
    }

    return this;
  }

  return { name, as };
}

function join(kind: ZSqlTableJoinKind) {
  return function (
    this: IZSqlTable,
    source: ZSqlSource,
    left: string,
    right: string,
  ) {
    this.joins.push({ source, kind, left, right });
    return this;
  };
}

function joinNoOn(kind: ZSqlTableJoinKind) {
  return function (this: IZSqlTable, source: ZSqlSource) {
    const left = "";
    const right = "";
    this.joins.push({ source, kind, left, right });
    return this;
  };
}

function table(source: ZSqlSource): IZSqlTable {
  return {
    source,
    joins: [],
    left: join(ZSqlTableJoinKind.Left),
    right: join(ZSqlTableJoinKind.Right),
    cross: joinNoOn(ZSqlTableJoinKind.Cross),
    inner: join(ZSqlTableJoinKind.Inner),
    full: join(ZSqlTableJoinKind.Full),
  };
}

export const ZSql = { source, table } as const;
