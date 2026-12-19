import type { SQLInputValue } from "node:sqlite";

import type {
  IZDatabaseQuery,
  IZDatabaseTarget,
  ZDatabaseColumn,
  ZDatabaseTable,
} from "@zthun/dalmart-db";
import type { IZFilter } from "@zthun/helpful-query";
import {
  isBinaryFilter,
  isCollectionFilter,
  isLogicFilter,
  isUnaryFilter,
  ZOperatorBinary,
  ZOperatorCollection,
  ZOperatorLogic,
  ZOperatorUnary,
  ZSortDirection,
} from "@zthun/helpful-query";

export function quote(name: string): string {
  return `"${name.replaceAll('"', '""')}"`;
}

function reference(name: string): string {
  return name.split(".").map(quote).join(".");
}

function alias(target: IZDatabaseTarget): string {
  return target.alias ? ` AS ${quote(target.alias)}` : "";
}

export function table(target: IZDatabaseTarget): string {
  return reference(target.name) + alias(target);
}

function column(target: ZDatabaseColumn): string {
  const col = typeof target === "string" ? { name: target } : target;
  const { name } = col;
  let sql = name === "*" ? "*" : reference(name);
  if (name.endsWith(".*")) sql = `${reference(name.slice(0, -2))}.*`;
  if (col.aggregate === "count") sql = `COUNT(${sql})`;
  return sql + alias(col);
}

const comparisons = {
  [ZOperatorBinary.Equal]: "=",
  [ZOperatorBinary.NotEqual]: "<>",
  [ZOperatorBinary.GreaterThan]: ">",
  [ZOperatorBinary.GreaterThanEqualTo]: ">=",
  [ZOperatorBinary.LessThan]: "<",
  [ZOperatorBinary.LessThanEqualTo]: "<=",
};

/** Collects positional bindings in placeholder order for one statement. */
export class ZSqliteStatement {
  public readonly parameters: SQLInputValue[] = [];

  public bind(value: SQLInputValue | boolean | Date): string {
    if (typeof value === "boolean") value = Number(value);
    if (value instanceof Date) value = value.toISOString();
    this.parameters.push(value);
    return "?";
  }

  public select(q: IZDatabaseQuery): string {
    const fields = q.select?.length ? q.select.map(column).join(", ") : "*";
    let sql = `SELECT ${fields} FROM ${this._from(q.from)}${this.where(q.where)}`;
    if (q.orderBy?.subject) {
      const dir =
        q.orderBy.direction === ZSortDirection.Descending ? "DESC" : "ASC";
      sql += ` ORDER BY ${reference(q.orderBy.subject)} ${dir}`;
    }
    if (q.top != null || q.skip != null) {
      sql += ` LIMIT ${this.bind(q.top ?? -1)}`;
      if (q.skip != null) sql += ` OFFSET ${this.bind(q.skip)}`;
    }
    return sql;
  }

  public where(filter?: IZFilter): string {
    return filter ? ` WHERE ${this._filter(filter)}` : "";
  }

  private _from(source: ZDatabaseTable): string {
    if (typeof source === "string") return reference(source);
    if ("name" in source) return table(source);

    const left = table(source.left);
    const right = table(source.right);
    if (source.type === "union") {
      if (source.on) throw new Error("UNION does not support ON.");
      return `(SELECT * FROM ${left} UNION SELECT * FROM ${right})`;
    }
    const join =
      source.type === "left"
        ? "LEFT"
        : source.type === "cross"
          ? "CROSS"
          : "INNER";
    const on = source.on ? ` ON ${this._filter(source.on, true)}` : "";
    return `${left} ${join} JOIN ${right}${on}`;
  }

  private _filter(filter: IZFilter, joining = false): string {
    if (isLogicFilter(filter)) {
      const and = filter.operator === ZOperatorLogic.And;
      if (!filter.clauses.length) return and ? "1" : "0";
      const clauses = filter.clauses.map((c) => this._filter(c, joining));
      return `(${clauses.join(and ? " AND " : " OR ")})`;
    }

    const key = reference(filter.subject);
    if (isUnaryFilter(filter)) {
      return `${key} IS ${filter.operator === ZOperatorUnary.IsNull ? "" : "NOT "}NULL`;
    }
    if (isCollectionFilter(filter)) {
      const op = filter.operator === ZOperatorCollection.In ? "IN" : "NOT IN";
      const values = filter.values.map((v) => this.bind(v));
      return `${key} ${op} (${values.join(", ")})`;
    }
    if (isBinaryFilter(filter)) {
      const { operator, value } = filter;
      switch (operator) {
        case ZOperatorBinary.Like:
        case ZOperatorBinary.StartsWith:
        case ZOperatorBinary.EndsWith: {
          const prefix = operator === ZOperatorBinary.StartsWith ? "" : "%";
          const suffix = operator === ZOperatorBinary.EndsWith ? "" : "%";
          const text = String(value).replaceAll(/[\\%_]/g, "\\$&");
          return `${key} LIKE ${this.bind(prefix + text + suffix)} ESCAPE '\\'`;
        }
        default: {
          if (value === null && operator === ZOperatorBinary.Equal)
            return `${key} IS NULL`;
          if (value === null && operator === ZOperatorBinary.NotEqual)
            return `${key} IS NOT NULL`;
          // In ON clauses a string operand names the other column.
          const rhs =
            joining && typeof value === "string"
              ? reference(value)
              : this.bind(value);
          return `${key} ${comparisons[operator]} ${rhs}`;
        }
      }
    }
    throw new Error("Unsupported SQLite filter.");
  }
}
