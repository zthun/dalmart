import type { IZSqlFromCompiler } from "./sql-from-compiler.mjs";
import type { IZSqlInsertCompiler } from "./sql-insert-compiler.mjs";
import type {
  ZSqlFrom,
  ZSqlKey,
  ZSqlScope,
  ZSqlValidateFrom,
} from "./sql-scope.mjs";

export interface IZSqlDialect<S> {
  from<T extends ZSqlFrom<S>>(
    table: T & ZSqlValidateFrom<S, NoInfer<T>>,
  ): IZSqlFromCompiler<ZSqlScope<S, T>>;
  insert<T extends ZSqlKey<S>>(table: T): IZSqlInsertCompiler<S[T]>;
}
