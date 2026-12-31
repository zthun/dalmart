/**
 * Moves a database schema between versions.
 */
export interface IZDatabaseMigration {
  /**
   * Applies or undoes migrations to reach a target version.
   *
   * @param version -
   *        The target version as a string. Omit it to apply all pending
   *        migrations or pass `"0"` to undo all applied migrations.
   *
   * @returns
   *        A promise that resolves when the schema reaches the target
   *        version or rejects if a migration fails.
   */
  migrate(version?: string): Promise<void>;

  /**
   * Reads the current schema version.
   *
   * @returns
   *        A promise that resolves to the latest applied version or `0n`
   *        if none are applied. It rejects if the version cannot be read.
   */
  version(): Promise<bigint>;
}
