export interface IZDatabaseMigration {
  migrate(version?: string): Promise<void>;
}
