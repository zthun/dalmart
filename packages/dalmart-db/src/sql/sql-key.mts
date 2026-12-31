/**
 * String keys usable as table or column names.
 *
 * @typeParam S -
 *        The schema or row whose keys supply the names.
 */
export type ZSqlKey<S> = keyof S & string;

/**
 * String keys found on any member of a union of row types.
 *
 * @typeParam T -
 *        The union of rows to inspect for column names.
 */
export type ZKeysOfUnion<T> = T extends unknown ? ZSqlKey<T> : never;
