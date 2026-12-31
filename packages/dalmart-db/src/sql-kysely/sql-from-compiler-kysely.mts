import type { IZFilter, IZSort } from "@zthun/helpful-query";
import type { SelectQueryBuilder } from "kysely";
import { castArray } from "lodash-es";

import type { ZDatabaseRow } from "../database/database-relational.mjs";
import type { IZSqlCompiled } from "../sql/sql-compilable.mjs";
import type {
  IZSqlFromCompiler,
  ZSqlSelect,
} from "../sql/sql-from-compiler.mjs";
import type { ZSqlSource } from "../sql/sql-source.mjs";
import { sourceName } from "../sql/sql-source.mjs";
import { orderBySort } from "./order-by-sort.mjs";
import { whereFilter } from "./where-filter.mjs";

export class ZSqlFromCompilerKysely<S> implements IZSqlFromCompiler<S> {
  public constructor(
    private readonly _kysely: SelectQueryBuilder<ZDatabaseRow, string, unknown>,
  ) {}

  public select<const T extends ZSqlSelect<S>>(
    columns: T,
  ): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely<S>(
      columns === "*"
        ? this._kysely.selectAll()
        : this._kysely.select(castArray<ZSqlSource>(columns).map(sourceName)),
    );
  }

  public filter(filter: IZFilter): IZSqlFromCompiler<S> {
    const where = this._kysely.where((eb) => whereFilter(eb, filter));
    return new ZSqlFromCompilerKysely<S>(where);
  }

  public limit(size?: bigint | number): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely<S>(
      size == null ? this._kysely.clearLimit() : this._kysely.limit(size),
    );
  }

  public offset(rows?: bigint | number): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely<S>(
      rows == null ? this._kysely.clearOffset() : this._kysely.offset(rows),
    );
  }

  public sort(sort: readonly IZSort[]): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely<S>(orderBySort(this._kysely, sort));
  }

  public compile(): IZSqlCompiled {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
