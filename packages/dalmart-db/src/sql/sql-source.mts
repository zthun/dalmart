export interface IZSqlSource<
  N extends string = string,
  A extends string | undefined = string | undefined,
> {
  readonly name: N;
  readonly alias?: A;

  as<A extends string | undefined = undefined>(alias?: A): IZSqlSource<N, A>;
}

export type ZSqlSource<N extends string = string> = IZSqlSource<N> | N;
export type ZSqlName<T> = T extends IZSqlSource ? T["name"] : T;

export type ZSqlAlias<T> =
  T extends IZSqlSource<infer N, infer A>
    ? A extends string
      ? A
      : N
    : T & string;

export function sourceName(source: ZSqlSource): string {
  if (typeof source === "string") {
    return source;
  }

  const { name, alias } = source;
  return alias == null || alias === name ? name : `${name} as ${alias}`;
}
