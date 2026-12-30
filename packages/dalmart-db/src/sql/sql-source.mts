export interface IZSqlSource {
  readonly name: string;
  readonly alias?: string;

  as(alias?: string): IZSqlSource;
}

export type ZSqlSource = IZSqlSource | string;
