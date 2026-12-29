import type { ZDatabaseParameters } from "../database/database-relational.mjs";

export interface IZSqlCompiled {
  sql: string;
  parameters: ZDatabaseParameters;
}

export interface IZSqlCompilable {
  compile(): IZSqlCompiled;
}
