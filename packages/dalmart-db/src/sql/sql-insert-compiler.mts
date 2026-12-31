import type { IZSqlCompilable } from "./sql-compilable.mjs";

// Nullable and optional columns may be omitted on insert.
type ZOptionalColumns<Row> = {
  [K in keyof Row]-?: null extends Row[K]
    ? K
    : undefined extends Row[K]
      ? K
      : never;
}[keyof Row];

export type ZSqlInsertRow<R> = Omit<R, ZOptionalColumns<R>> &
  Partial<Pick<R, ZOptionalColumns<R>>>;

export type ZSqlInsertRows<R> = readonly ZSqlInsertRow<R>[];

export interface IZSqlInsertCompiler<R> extends IZSqlCompilable {
  values(rows: ZSqlInsertRow<R> | ZSqlInsertRows<R>): IZSqlInsertCompiler<R>;
}
