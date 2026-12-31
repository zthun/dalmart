/**
 * A named table or column that can be given an alias.
 *
 * @typeParam N -
 *        The original table name or column reference.
 * @typeParam A -
 *        The current alias, or `undefined` for an unaliased source.
 */
export interface IZSqlSource<
  N extends string = string,
  A extends string | undefined = string | undefined,
> {
  /** Original table or column reference. */
  readonly name: N;
  /** Visible table name or result column label, when assigned. */
  readonly alias?: A;

  /**
   * Changes this source's alias.
   *
   * @typeParam A -
   *        The replacement alias literal, or `undefined` to clear the alias.
   *
   * @param alias -
   *        The new name. Omit to remove the alias.
   *
   * @returns
   *        The same source typed with the new alias.
   */
  as<A extends string | undefined = undefined>(alias?: A): IZSqlSource<N, A>;
}

/**
 * A plain name or a source that supports aliasing.
 *
 * @typeParam N -
 *        The permitted table names or column references before aliasing.
 */
export type ZSqlSource<N extends string = string> = IZSqlSource<N> | N;

/**
 * The original name used to look up a source in the schema.
 *
 * @typeParam T -
 *        The plain name or source object to inspect.
 */
export type ZSqlName<T> = T extends IZSqlSource ? T["name"] : T;

/**
 * The source alias if present, otherwise the original name.
 *
 * @typeParam T -
 *        The plain name or source object whose visible name is needed.
 */
export type ZSqlAlias<T> =
  T extends IZSqlSource<infer N, infer A>
    ? A extends string
      ? A
      : N
    : T & string;

/**
 * Formats a table or column reference for the SQL builder.
 *
 * @param source -
 *        A plain name or a source with an optional alias.
 *
 * @returns
 *        `name as alias` when the alias differs from the name, otherwise
 *        the original name.
 */
export function sourceName(source: ZSqlSource): string {
  if (typeof source === "string") {
    return source;
  }

  const { name, alias } = source;
  return alias == null || alias === name ? name : `${name} as ${alias}`;
}
