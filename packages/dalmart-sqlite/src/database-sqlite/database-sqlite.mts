import { DatabaseSync } from "node:sqlite";

import type {
  IZDatabaseOptions,
  IZDatabaseQuery,
  IZDatabaseRelational,
  IZDatabaseTransaction,
  ZDatabaseRow,
} from "@zthun/dalmart-db";

import { quote, table, ZSqliteStatement } from "../convert/sql.mjs";

/**
 * Uses one SQLite connection so an in-memory database survives between calls.
 * In join conditions, binary comparisons use string values as column names.
 */
export class ZDatabaseSqlite implements IZDatabaseRelational {
  /** The underlying connection, available for schema setup. */
  public readonly $database: DatabaseSync;

  public constructor(options: IZDatabaseOptions = {}) {
    this.$database = new DatabaseSync(
      options.url ?? options.database ?? ":memory:",
      {
        timeout: options.timeout ?? 0,
      },
    );
  }

  public close(): void {
    this.$database.close();
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    q: IZDatabaseQuery,
  ): Promise<T[]> {
    return Promise.try(() => {
      const statement = new ZSqliteStatement();
      const sql = statement.select(q);
      return this.$database.prepare(sql).all(...statement.parameters) as T[];
    });
  }

  /** {@inheritDoc IZDatabaseRelational.transact} */
  public transact(t: IZDatabaseTransaction): Promise<number> {
    return Promise.try(() => this._transact(t));
  }

  private _transact(t: IZDatabaseTransaction): number {
    const target = table(t.target);
    const statement = new ZSqliteStatement();
    let sql: string;
    switch (t.__type) {
      case "insert":
        return this._insert(target, t.values);
      case "update": {
        const fields = Object.entries(t.template).map(
          ([key, value]) => `${quote(key)} = ${statement.bind(value)}`,
        );
        if (!fields.length) return 0;
        sql = `UPDATE ${target} SET ${fields.join(", ")}${statement.where(t.where)}`;
        break;
      }
      case "delete":
        sql = `DELETE FROM ${target}${statement.where(t.where)}`;
        break;
      default:
        throw new Error("Unsupported SQLite transaction.");
    }
    return Number(
      this.$database.prepare(sql).run(...statement.parameters).changes,
    );
  }

  private _insert(target: string, rows: ZDatabaseRow[]): number {
    if (!rows.length) return 0;

    // Keep the batch atomic even inside a caller's transaction.
    // cspell:ignore SAVEPOINT
    this.$database.exec("SAVEPOINT dalmart_insert");
    try {
      let changes = 0;
      for (const row of rows) {
        const statement = new ZSqliteStatement();
        const fields = Object.keys(row).map(quote);
        const values = Object.values(row).map((v) => statement.bind(v));
        const clause = fields.length
          ? `(${fields.join(", ")}) VALUES (${values.join(", ")})`
          : "DEFAULT VALUES";
        const insert = this.$database.prepare(
          `INSERT INTO ${target} ${clause}`,
        );
        changes += Number(insert.run(...statement.parameters).changes);
      }
      this.$database.exec("RELEASE dalmart_insert");
      return changes;
    } catch (error) {
      if (this.$database.isTransaction) {
        this.$database.exec(
          "ROLLBACK TO dalmart_insert; RELEASE dalmart_insert",
        );
      }
      throw error;
    }
  }
}
