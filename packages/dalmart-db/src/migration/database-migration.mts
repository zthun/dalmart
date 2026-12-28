/**
 * Moves a database schema between versions.
 */
export interface IZDatabaseMigration {
  /**
   * Applies or undoes migrations to reach a target version.
   *
   * The promise rejects if a migration fails.
   *
   * @param version -
   *        The target schema version. Omit it to apply all pending migrations.
   */
  migrate(version?: string): Promise<void>;

  /**
   * The current version of the database.
   *
   * @returns
   *        The current numeric version of the database.
   */
  version(): Promise<bigint>;
}
