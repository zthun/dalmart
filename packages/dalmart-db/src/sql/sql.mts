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

function join(
  this: ZMutable<IZSqlTable>,
  k: ZSqlTableJoinKind,
  s: ZSqlSource,
  l: string,
  r: string,
) {
  const _source = typeof s === "string" ? source(s) : s;

  this.joins.push({
    source: _source,
    kind: k,
    left: l,
    right: r,
  });

  return this;
}

function table(source: ZSqlSource): IZSqlTable {
  // We need a temp object so we can correctly typescript-fu the this
  // pointer.  This will eventually be our final IZSqlTable object
  // with all methods implemented.
  type ZTableValues = Pick<IZSqlTable, "source" | "joins">;

  const _table: ZTableValues = {
    source,
    joins: [],
  };

  return {
    ..._table,
    left: join.bind(_table, ZSqlTableJoinKind.Left),
    right: join.bind(_table, ZSqlTableJoinKind.Right),
    cross: join.bind(_table, ZSqlTableJoinKind.Cross),
    inner: join.bind(_table, ZSqlTableJoinKind.Inner),
  };
}

export const ZSql = { source, table } as const;
