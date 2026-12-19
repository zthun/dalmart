export interface IZDatabaseMigration {
  migrate(): Promise<void>;
}
