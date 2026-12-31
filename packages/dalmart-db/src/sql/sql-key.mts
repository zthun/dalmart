export type ZSqlKey<S> = keyof S & string;
export type ZKeysOfUnion<T> = T extends unknown ? ZSqlKey<T> : never;
