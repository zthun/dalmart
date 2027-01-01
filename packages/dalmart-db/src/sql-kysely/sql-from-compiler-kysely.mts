import type { IZFilter, IZSort } from "@zthun/helpful-query";
import type { SelectQueryBuilder } from "kysely";
import { castArray } from "lodash-es";

import type { ZDatabaseRow } from "../database/database-relational.mjs";
import type { IZSqlAggregate } from "../sql/sql-aggregate.mjs";
import type { IZSqlCompiled } from "../sql/sql-compilable.mjs";
import type {
  IZSqlFromCompiler,
  ZSqlSelect,
} from "../sql/sql-from-compiler.mjs";
import type { ZSqlSource } from "../sql/sql-source.mjs";
import { orderBySort } from "./order-by-sort.mjs";
import { selectExpression } from "./select-expression.mjs";
import { whereFilter } from "./where-filter.mjs";

/**
 * Wraps a Kysely SELECT builder and returns a new compiler for each change.
 *
 * @typeParam S -
 *        The visible table names and aliases mapped to their row types.
 */
export class ZSqlFromCompilerKysely<S> implements IZSqlFromCompiler<S> {
  /**
   * Initializes a new instance of this object.
   *
   * @param _kysely -
   *        The SELECT builder with the current sources and clauses.
   */
  public constructor(
    private readonly _kysely: SelectQueryBuilder<ZDatabaseRow, string, unknown>,
  ) {}

  /** {@inheritDoc IZSqlFromCompiler.select} */
  public select<const T extends ZSqlSelect<S>>(
    columns: T,
  ): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely<S>(
      columns === "*"
        ? this._kysely.selectAll()
        : this._kysely.select((eb) => {
            const _columns = castArray<ZSqlSource | IZSqlAggregate>(columns);
            return _columns.map((e) => selectExpression(eb, e));
          }),
    );
  }

  /** {@inheritDoc IZSqlFromCompiler.filter} */
  public filter(filter?: IZFilter): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely<S>(
      filter === undefined
        ? this._kysely.clearWhere()
        : this._kysely.where((eb) => whereFilter(eb, filter)),
    );
  }

  /** {@inheritDoc IZSqlFromCompiler.page} */
  public page(
    page: number | bigint = 1,
    size: number | bigint = Infinity,
  ): IZSqlFromCompiler<S> {
    const query = this._kysely.clearLimit().clearOffset();

    const current = page < 1 ? 1 : page;

    if (size < 0 || (typeof size === "number" && !Number.isFinite(size))) {
      return new ZSqlFromCompilerKysely<S>(
        current > 1 ? query.limit(0) : query,
      );
    }

    if (size === 0 || size === 0n) {
      return new ZSqlFromCompilerKysely<S>(query.limit(0));
    }

    const offset =
      typeof current === "number" && typeof size === "number"
        ? (current - 1) * size
        : (BigInt(current) - 1n) * BigInt(size);

    return new ZSqlFromCompilerKysely<S>(query.limit(size).offset(offset));
  }

  /** {@inheritDoc IZSqlFromCompiler.sort} */
  public sort(sort?: readonly IZSort[]): IZSqlFromCompiler<S> {
    return new ZSqlFromCompilerKysely<S>(
      sort === undefined
        ? this._kysely.clearOrderBy()
        : orderBySort(this._kysely, sort),
    );
  }

  /** {@inheritDoc IZSqlCompilable.compile} */
  public compile(): IZSqlCompiled {
    const { sql, parameters } = this._kysely.compile();
    return { sql, parameters };
  }
}
