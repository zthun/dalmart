import type { IZSqlFromCompiler, ZQualified } from "./sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "./sql-insert-compiler.mjs";
import type { ZSqlKey } from "./sql-key.mjs";
import type { ZSqlAlias, ZSqlName, ZSqlSource } from "./sql-source.mjs";
import type { IZSqlTable, ZSqlTable } from "./sql-table.mjs";

/**
 * A schema table, an aliased table, or a table with joins.
 *
 * @typeParam S -
 *        The database schema that supplies legal table names.
 */
export type ZSqlFrom<S> = ZSqlSource<ZSqlKey<S>> | IZSqlTable;

/**
 * All sources contributed by a table expression, including joins.
 *
 * @typeParam T -
 *        The source or joined table passed to `from`.
 */
type ZSources<T> = T extends IZSqlTable ? T["source"] : T;

/**
 * Maps visible table names to row types. Aliases replace the original names.
 * If the source names widen to `string`, the entire schema remains in scope.
 *
 * @typeParam S -
 *        The database schema before applying the FROM clause.
 * @typeParam T -
 *        The table expression that determines which names are visible.
 */
export type ZSqlScope<S, T extends ZSqlTable> =
  string extends ZSqlName<ZSources<T>>
    ? S
    : {
        [P in ZSources<T> as ZSqlAlias<P>]: S[ZSqlName<P> & keyof S];
      };

/**
 * Checks the stored join operands against the inferred table scope.
 * Plain sources and tables with widened names need no additional constraint.
 *
 * @typeParam S -
 *        The schema against which table and column names are checked.
 * @typeParam T -
 *        The inferred FROM expression, including aliases and join operands.
 */
export type ZSqlValidateFrom<S, T extends ZSqlTable> = T extends IZSqlTable
  ? string extends ZSqlName<T["source"]>
    ? unknown
    : {
        source: ZSqlSource<ZSqlKey<S>>;
        joins: readonly {
          left: ZQualified<ZSqlScope<S, T>> | "";
          right: ZQualified<ZSqlScope<S, T>> | "";
        }[];
      }
  : unknown;

/**
 * Starts SQL statements for a database.
 *
 * @typeParam S -
 *        A map from database table names to their row types.
 */
export interface IZSqlDialect<S> {
  /**
   * Starts a SELECT with the specified tables in scope.
   *
   * @typeParam T -
   *        The inferred table expression, including its aliases and joins.
   *
   * @param table -
   *        A table name, an aliased source, or a join built with `ZSql.table`.
   *
   * @returns
   *        A compiler that accepts columns from the visible sources.
   */
  from<T extends ZSqlFrom<S>>(
    table: T & ZSqlValidateFrom<S, NoInfer<T>>,
  ): IZSqlFromCompiler<ZSqlScope<S, T>>;

  /**
   * Starts an INSERT.
   *
   * @typeParam T -
   *        The table name that determines the input row type.
   *
   * @param table -
   *        The destination table name in the schema.
   *
   * @returns
   *        A compiler that accepts rows for the destination table.
   */
  insert<T extends ZSqlKey<S>>(table: T): IZSqlInsertCompiler<S[T]>;
}
