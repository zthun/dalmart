import type { IZSqlFromCompiler, ZQualified } from "./sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "./sql-insert-compiler.mjs";
import type { ZSqlKey } from "./sql-key.mjs";
import type { ZSqlAlias, ZSqlName, ZSqlSource } from "./sql-source.mjs";
import type { IZSqlTable, ZSqlTable } from "./sql-table.mjs";

export type ZSqlFrom<S> = ZSqlSource<ZSqlKey<S>> | IZSqlTable;

type ZSources<T> = T extends IZSqlTable ? T["source"] : T;

// Aliases replace table names. A table passed through an untyped helper
// (e.g. ReturnType<typeof ZSql.table>) has lost its individual source names.
export type ZSqlScope<S, T extends ZSqlTable> =
  string extends ZSqlName<ZSources<T>>
    ? S
    : {
        [P in ZSources<T> as ZSqlAlias<P>]: S[ZSqlName<P> & keyof S];
      };

// Validate the stored join operands against the schema, without letting an
// invalid operand influence inference of the table or its aliases.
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

export interface IZSqlDialect<S> {
  from<T extends ZSqlFrom<S>>(
    table: T & ZSqlValidateFrom<S, NoInfer<T>>,
  ): IZSqlFromCompiler<ZSqlScope<S, T>>;

  insert<T extends ZSqlKey<S>>(table: T): IZSqlInsertCompiler<S[T]>;
}
