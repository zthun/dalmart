export interface IZSqlSource<N extends string = string> {
  readonly name: N;
  readonly alias?: string;

  as(name: string): IZSqlSource;
}

export type ZSqlSource<N extends string> = IZSqlSource<N> | string;
