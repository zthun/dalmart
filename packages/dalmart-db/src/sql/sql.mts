import type { ZBranded } from "@zthun/helpful-fn";

/**
 * A branded string that represents a sql statement.
 */
export type ZSql = ZBranded<string, "sql">;
