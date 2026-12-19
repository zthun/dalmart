import type { IZDatabaseMigration } from "@zthun/dalmart-db";
import Postgrator from "postgrator";

import type { ZDatabaseSqlite } from "./database-sqlite.mjs";

export class ZDatabaseSqliteMigrate implements IZDatabaseMigration {
  private _migrator: Postgrator;

  public constructor(
    migrations: string,
    private _db: ZDatabaseSqlite,
  ) {
    this._migrator = new Postgrator({
      migrationPattern: migrations,
      driver: "sqlite3",
      schemaTable: "__dalmart_migrations",
      execSqlScript: (sql) => this._db.exec(sql),
      execQuery: async (sql) => {
        const rows = await this._db.query(sql);
        return { rows };
      },
    });
  }

  public async migrate(version: string = "max"): Promise<void> {
    await this._migrator.migrate(version);
  }
}
