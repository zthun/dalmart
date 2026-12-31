import type { IZFilter, IZSort } from "@zthun/helpful-query";

import type { IZSqlCompilable } from "./sql-compilable.mjs";
import type { ZKeysOfUnion, ZSqlKey } from "./sql-key.mjs";
import type { ZSqlSource } from "./sql-source.mjs";

export type ZQualified<S> = {
  [K in ZSqlKey<S>]: `${K}.${ZSqlKey<S[K]>}`;
}[ZSqlKey<S>];

export type ZUnqualified<S> = {
  [K in ZSqlKey<S>]: Exclude<
    ZSqlKey<S[K]>,
    ZKeysOfUnion<S[Exclude<ZSqlKey<S>, K>]>
  >;
}[ZSqlKey<S>];

export type ZSqlColumnStar = "*";
export type ZSqlColumn<S> = ZSqlSource<ZQualified<S> | ZUnqualified<S>>;
export type ZSqlColumns<S> = readonly ZSqlColumn<S>[];
export type ZSqlSelect<S> = ZSqlColumnStar | ZSqlColumn<S> | ZSqlColumns<S>;

export interface IZSqlFromCompiler<S> extends IZSqlCompilable {
  select<const T extends ZSqlSelect<S>>(columns: T): IZSqlFromCompiler<S>;
  filter(filter: IZFilter): IZSqlFromCompiler<S>;
  sort(sort: readonly IZSort[]): IZSqlFromCompiler<S>;
  limit(size?: number | bigint): IZSqlFromCompiler<S>;
  offset(rows?: number | bigint): IZSqlFromCompiler<S>;
}
