import { text } from "node:stream/consumers";

import type {
  IZDatabaseMigration,
  IZDatabaseOptions,
  IZDatabaseRelational,
  IZSqlDialect,
  ZDatabaseParameters,
  ZDatabaseRow,
  ZSqlStatement,
} from "@zthun/dalmart-db";
import {
  ZDatabaseMigrationPostgrator,
  ZSqlDialectKysely,
} from "@zthun/dalmart-db";
import { createError, firstDefined } from "@zthun/helpful-fn";
import {
  DummyDriver,
  Kysely,
  PostgresAdapter,
  PostgresIntrospector,
  PostgresQueryCompiler,
} from "kysely";
import { Pool, Query, TypeOverrides, types } from "pg";

/**
 * Opens a PostgreSQL pool and reads integer columns as bigint. Statements
 * retain their validated SQL text so any pooled connection can execute them.
 *
 * Call {@link ZDatabasePostgres.close} when finished.
 */
export class ZDatabasePostgres implements IZDatabaseRelational<string> {
  private readonly _options: IZDatabaseOptions;
  private readonly _pool: Pool;

  /** {@inheritDoc IZDatabaseRelational.driver} */
  public readonly driver = "pg";

  /**
   * Initializes a new instance of this object.
   *
   * @param options -
   *        Set `url` to a PostgreSQL connection string, `database` to the
   *        database name for the pool and migrations, and `timeout` to the
   *        connection timeout in milliseconds.
   */
  public constructor(options: IZDatabaseOptions = {}) {
    this._options = options;
    const parsers = new TypeOverrides();
    parsers.setTypeParser(types.builtins.INT2, BigInt);
    parsers.setTypeParser(types.builtins.INT4, BigInt);
    parsers.setTypeParser(types.builtins.INT8, BigInt);
    this._pool = new Pool({
      types: parsers,
      connectionString: options.url,
      database: options.database,
      connectionTimeoutMillis: options.timeout,
    });
  }

  private async _try<R>(doFn: () => R | Promise<R>) {
    try {
      return await doFn();
    } catch (e) {
      return Promise.reject(createError(e));
    }
  }

  public dialect<TSchema>(): IZSqlDialect<TSchema> {
    const kysely = new Kysely<TSchema>({
      dialect: {
        createDriver: () => new DummyDriver(),
        createAdapter: () => new PostgresAdapter(),
        createIntrospector: (db) => new PostgresIntrospector(db),
        createQueryCompiler: () => new PostgresQueryCompiler(),
      },
    });

    return new ZSqlDialectKysely<TSchema>(kysely);
  }

  /** {@inheritDoc IZDatabaseRelational.migrator} */
  public migrator(migrations: string): IZDatabaseMigration {
    return new ZDatabaseMigrationPostgrator(this, {
      database: this._options.database,
      driver: "pg",
      migrations,
    });
  }

  /** {@inheritDoc IZDatabaseRelational.sql} */
  public sql(query: string): Promise<ZSqlStatement<string>> {
    return this._try(async () => {
      const client = await this._pool.connect();
      try {
        // Send Parse and Sync only. Bind and Execute belong to query/run.
        await new Promise<void>((resolve, reject) => {
          const statement = new Query(query, (error) =>
            error ? reject(error) : resolve(),
          );
          statement.submit = (connection) => {
            connection.parse({ name: "", text: query, types: [] }, true);
            connection.sync();
          };
          client.query(statement);
        });
        return { handle: query };
      } finally {
        client.release();
      }
    });
  }

  /** {@inheritDoc IZDatabaseRelational.exec} */
  public exec(stream: NodeJS.ReadableStream): Promise<void> {
    return this._try(async () => {
      await this._pool.query(await text(stream));
    });
  }

  /** {@inheritDoc IZDatabaseRelational.query} */
  public query<T extends ZDatabaseRow = ZDatabaseRow>(
    sql: ZSqlStatement<string>,
    params: ZDatabaseParameters = [],
  ): Promise<T[]> {
    return this._try(async () => {
      const result = await this._pool.query<T>(sql.handle, [...params]);
      return result.rows;
    });
  }

  /** {@inheritDoc IZDatabaseRelational.run} */
  public run(
    sql: ZSqlStatement<string>,
    params: ZDatabaseParameters = [],
  ): Promise<number> {
    return this._try(async () => {
      const result = await this._pool.query(sql.handle, [...params]);
      const rowCount = firstDefined(0, result.rowCount);
      return result.command === "SELECT" ? 0 : rowCount;
    });
  }

  /** {@inheritDoc IZDatabaseRelational.close} */
  public async close(): Promise<void> {
    await this._pool.end();
  }
}
