import type { ZSqlAlias, ZSqlSource } from "./sql-source.mjs";

type ZReference<T> = `${ZSqlAlias<T>}.${string}`;

type ZNewSource<S, N> =
  string extends ZSqlAlias<S>
    ? N
    : ZSqlAlias<N> extends ZSqlAlias<S>
      ? never
      : N;

type ZJoin<S extends ZSqlSource, C extends string> = <
  N extends ZSqlSource,
  const O extends
    | [left: ZReference<S>, right: ZReference<N>]
    | [left: ZReference<N>, right: ZReference<S>],
>(
  source: N & ZNewSource<S, NoInfer<N>>,
  ...on: O
) => IZSqlTable<S | N, C | O[number]>;

export enum ZSqlTableJoinKind {
  Left = "left",
  Right = "right",
  Inner = "inner",
  Cross = "cross",
  Full = "full",
}

export interface IZSqlTable<
  S extends ZSqlSource = ZSqlSource,
  C extends string = string extends S ? string : never,
> {
  readonly source: S;

  readonly joins: {
    source: S;
    kind: ZSqlTableJoinKind;
    left: C | "";
    right: C | "";
  }[];

  left: ZJoin<S, C>;
  right: ZJoin<S, C>;
  inner: ZJoin<S, C>;
  cross<Next extends ZSqlSource>(
    source: Next & ZNewSource<S, NoInfer<Next>>,
  ): IZSqlTable<S | Next, C>;
  full: ZJoin<S, C>;
}

export type ZSqlTable = ZSqlSource | IZSqlTable;
