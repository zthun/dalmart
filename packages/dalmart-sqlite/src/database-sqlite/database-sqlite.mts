import { DatabaseSync } from "node:sqlite";

import {
  isTransactionDelete,
  isTransactionInsert,
  isTransactionUpdate,
  type IZDatabaseOptions,
  type IZDatabaseQuery,
  type IZDatabaseRelational,
  type IZDatabaseTransaction,
  type ZDatabaseRow,
} from "@zthun/dalmart-db";

import { quote, table, ZSqliteStatement } from "../convert/sql.mjs";

/**
 * Uses one SQLite connection so an in-memory database survives between calls.
 * In join conditions, binary comparisons use string values as column names.
 */
export class ZDatabaseSqlite implements IZDatabaseRelational {
  /** The underlying connection, available for schema setup. */
  public readonly _database: DatabaseSync;

  public constructor(options: IZDatabaseOptions = {}) {
    this._database = new DatabaseSync(
      options.url ?? options.database ?? ":memory:",
      {
        timeout: options.timeout ?? 0,
      },
    );
  }

  public close(): void {
    this._database.close();
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    q: IZDatabaseQuery,
  ): Promise<T[]> {
    return Promise.try(() => {
      const statement = new ZSqliteStatement();
      const sql = statement.select(q);
      return this._database.prepare(sql).all(...statement.parameters) as T[];
    });
  }

  /** {@inheritDoc IZDatabaseRelational.transact} */
  public transact(t: IZDatabaseTransaction): Promise<number> {
    const target = table(t.target);
    const statement = new ZSqliteStatement();
    let sql: string = "";

    if (isTransactionInsert(t)) {
      return Promise.resolve(this._insert(target, t.values));
    }

    if (isTransactionUpdate(t)) {
      const fields = Object.entries(t.template).map(
        ([key, value]) => `${quote(key)} = ${statement.bind(value)}`,
      );

      if (!fields.length) {
        return Promise.resolve(0);
      }

      sql = `UPDATE ${target} SET ${fields.join(", ")}${statement.where(t.where)}`;
    }

    if (isTransactionDelete(t)) {
      sql = `DELETE FROM ${target}${statement.where(t.where)}`;
    }

    return Promise.resolve(
      Number(this._database.prepare(sql).run(...statement.parameters).changes),
    );
  }

  private _insert(target: string, rows: ZDatabaseRow[]): number {
    if (!rows.length) return 0;

    // Keep the batch atomic even inside a caller's transaction.
    // cspell:ignore SAVEPOINT
    this._database.exec("SAVEPOINT dalmart_insert");
    try {
      let changes = 0;
      for (const row of rows) {
        const statement = new ZSqliteStatement();
        const fields = Object.keys(row).map(quote);
        const values = Object.values(row).map((v) => statement.bind(v));
        const clause = fields.length
          ? `(${fields.join(", ")}) VALUES (${values.join(", ")})`
          : "DEFAULT VALUES";
        const insert = this._database.prepare(
          `INSERT INTO ${target} ${clause}`,
        );
        changes += Number(insert.run(...statement.parameters).changes);
      }
      this._database.exec("RELEASE dalmart_insert");
      return changes;
    } catch (error) {
      if (this._database.isTransaction) {
        this._database.exec(
          "ROLLBACK TO dalmart_insert; RELEASE dalmart_insert",
        );
      }
      throw error;
    }
  }
}
