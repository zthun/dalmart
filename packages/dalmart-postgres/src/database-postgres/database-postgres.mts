/* eslint-disable @typescript-eslint/no-unused-vars */
import type {
  IZDatabaseMigration,
  IZDatabaseOptions,
  IZDatabaseRelational,
  ZDatabaseParameters,
  ZDatabaseRow,
  ZSqlStatement,
} from "@zthun/dalmart-db";

/**
 * Opens one PostgreSQL connection using the pg driver. This adapter is a
 * stub: every operation throws `Error("Not yet implemented")` until the
 * driver work lands. The shared test suite in `@zthun/dalmart-test` reports
 * skips for the stub and runs the same tests once operations are implemented.
 */
export class ZDatabasePostgres implements IZDatabaseRelational {
  private readonly _options: IZDatabaseOptions;

  /**
   * Initializes a new instance of this object. The stub stores the options
   * without opening a connection.
   *
   * @param options -
   *        Set `url` to a PostgreSQL connection string. `database` and
   *        `timeout` configure the pool once implemented.
   */
  public constructor(options: IZDatabaseOptions = {}) {
    this._options = options;
  }

  /** {@inheritDoc IZDatabaseRelational.migrator} */
  public migrator(migrations: string): IZDatabaseMigration {
    throw new Error("Not yet implemented");
  }

  /** {@inheritDoc IZDatabaseRelational.sql} */
  public sql(query: string): Promise<ZSqlStatement> {
    throw new Error("Not yet implemented");
  }

  /** {@inheritdoc IZDatabaseRelational.exec} */
  public exec(stream: NodeJS.ReadableStream): Promise<void> {
    throw new Error("Not yet implemented");
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: ZSqlStatement,
    params: ZDatabaseParameters = [],
  ): Promise<T[]> {
    throw new Error("Not yet implemented");
  }

  /** {@inheritDoc IZDatabaseRelational.run} */
  public run(
    sql: ZSqlStatement,
    params: ZDatabaseParameters = [],
  ): Promise<number> {
    throw new Error("Not yet implemented");
  }
}
