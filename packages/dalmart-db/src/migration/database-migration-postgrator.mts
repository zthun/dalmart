import { Readable } from "node:stream";

import Postgrator from "postgrator";

import type { IZDatabaseRelational } from "../database/database-relational.mjs";
import type { IZDatabaseMigration } from "./database-migration.mjs";

/**
 * Postgrator migrator options.
 */
export interface IZPostgratorMigrationOptions {
  driver: "sqlite3" | "pg";
  database?: string;
  migrations?: string;
}

/**
 * Runs Postgrator migrations on an existing relational database connections and records
 * applied versions in `__dalmart_migrations`.
 *
 * This version of the migrator is decoupled from the adapter drivers.  You can use this
 * but if you do, you are responsible for matching the driver to the database implementation.
 *
 * A better approach is to construct one of these from the {@link IZDatabaseRelational.migration}
 * factory which will give you a migration object that will successfully migrate for you.
 */
export class ZDatabaseMigrationPostgrator implements IZDatabaseMigration {
  private _migrator: Postgrator;

  /**
   * Initializes a new instance of this object.
   *
   * @param driver -
   *        The database driver.
   * @param migrations -
   *        File glob matching numbered scripts such as `1.do.create.sql`
   *        and `1.undo.create.sql`.
   * @param _db -
   *        The open connection to migrate. The caller owns the connection.
   */
  public constructor(
    private _db: IZDatabaseRelational,
    { driver, database, migrations }: IZPostgratorMigrationOptions,
  ) {
    this._migrator = new Postgrator({
      migrationPattern: migrations,
      driver,
      database,
      schemaTable: "__dalmart_migrations",
      execSqlScript: async (query) => {
        const stream = Readable.from(query);
        return this._db.exec(stream);
      },
      execQuery: async (query) => {
        type T = { version: bigint };
        const sql = await this._db.sql(query);
        const migrations = await this._db.query<T>(sql);

        // In our system, integers are expected to be bigint.
        // So we're going to need to handle that properly.
        const rows = migrations.map((m) => ({
          ...m,
          version: Number(m.version),
        }));

        return { rows };
      },
    });
  }

  /** @inheritdoc  */
  public async migrate(version: string = "max"): Promise<void> {
    await this._migrator.migrate(version);
  }

  /** @inheritdoc */
  public async version(): Promise<bigint> {
    return BigInt(await this._migrator.getDatabaseVersion());
  }
}
