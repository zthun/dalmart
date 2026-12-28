import { Readable } from "node:stream";

import Postgrator from "postgrator";

import type { IZDatabaseRelational } from "../database/database-relational.mjs";
import type { IZDatabaseMigration } from "./database-migration.mjs";

/**
 * Configures Postgrator for an existing relational database.
 */
export interface IZPostgratorMigrationOptions {
  /** The SQL dialect used to manage the migration history table. */
  driver: "sqlite3" | "pg";
  /** The database name used for PostgreSQL metadata queries. */
  database?: string;
  /** File glob for the numbered scripts to load when calling `migrate`. */
  migrations?: string;
}

/**
 * Runs Postgrator migrations and records applied versions in `__dalmart_migrations`.
 *
 * Prefer {@link IZDatabaseRelational.migrator} to select the matching driver.
 * When constructing this class directly, match `driver` to the supplied adapter.
 */
export class ZDatabaseMigrationPostgrator implements IZDatabaseMigration {
  private _migrator: Postgrator;

  /**
   * Initializes a new instance of this object.
   *
   * @param _db -
   *        The open connection to migrate. The caller owns the connection.
   * @param options -
   *        The driver, database name, and glob matching scripts such as
   *        `1.do.create.sql` and `1.undo.create.sql`.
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

  /** {@inheritDoc IZDatabaseMigration.migrate} */
  public async migrate(version: string = "max"): Promise<void> {
    await this._migrator.migrate(version);
  }

  /** {@inheritDoc IZDatabaseMigration.version} */
  public async version(): Promise<bigint> {
    return BigInt(await this._migrator.getDatabaseVersion());
  }
}
