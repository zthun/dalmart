import { Readable } from "node:stream";

import type { IZDatabaseMigration } from "@zthun/dalmart-db";
import Postgrator from "postgrator";

import type { ZDatabaseSqlite } from "./database-sqlite.mjs";

/**
 * Runs Postgrator migrations on an existing SQLite connection and records
 * applied versions in `__dalmart_migrations`.
 */
export class ZDatabaseSqliteMigrate implements IZDatabaseMigration {
  private _migrator: Postgrator;

  /**
   * Initializes a new instance of this object.
   *
   * @param migrations -
   *        File glob matching numbered scripts such as `1.do.create.sql`
   *        and `1.undo.create.sql`.
   * @param _db -
   *        The open connection to migrate. The caller owns the connection.
   */
  public constructor(
    migrations: string,
    private _db: ZDatabaseSqlite,
  ) {
    this._migrator = new Postgrator({
      migrationPattern: migrations,
      driver: "sqlite3",
      schemaTable: "__dalmart_migrations",
      execSqlScript: async (query) => {
        const stream = Readable.from(query);
        return this._db.exec(stream);
      },
      execQuery: async (query) => {
        const sql = await this._db.sql(query);
        const rows = await this._db.query(sql);
        return { rows };
      },
    });
  }

  /**
   * Runs the scripts needed to reach a target schema version. The promise
   * rejects if Postgrator cannot validate or execute a migration.
   *
   * @param version -
   *        A numeric version string or `"max"` (the default) for the latest
   *        version. Use `"0"` to run all applicable undo scripts.
   */
  public async migrate(version: string = "max"): Promise<void> {
    await this._migrator.migrate(version);
  }
}
