import type { ZSqlSource } from "./sql-source.mjs";

export enum ZSqlTableJoinKind {
  Left = "left",
  Right = "right",
  Inner = "inner",
  Cross = "cross",
}

export interface IZSqlTable {
  readonly source: ZSqlSource;

  readonly joins: {
    source: ZSqlSource;
    kind: ZSqlTableJoinKind;
    left: string;
    right: string;
  }[];

  left(source: ZSqlSource, left: string, right: string): IZSqlTable;
  right(source: ZSqlSource, left: string, right: string): IZSqlTable;
  inner(source: ZSqlSource, left: string, right: string): IZSqlTable;
  cross(source: ZSqlSource, left: string, right: string): IZSqlTable;
}

export type ZSqlTable = ZSqlSource | IZSqlTable;
