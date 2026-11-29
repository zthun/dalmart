import type { IZDatabaseOptions } from "@zthun/dalmart-db";

/**
 * Starts a test database and provides a client for it.
 *
 * @typeParam TDatabase -
 *        The type of client returned when the server starts.
 */
export interface IZDatabaseServer<TDatabase> {
  /**
   * Checks whether the server is running.
   *
   * @returns
   *        A promise that resolves to `true` when the server reports that it
   *        is running.
   */
  running(): Promise<boolean>;
  /**
   * Starts the server and provides a database client.
   *
   * @param options -
   *        Optional database settings. The server determines which settings it
   *        uses.
   *
   * @returns
   *        A promise that resolves to the client.
   */
  start(options?: IZDatabaseOptions): Promise<TDatabase>;
  /**
   * Requests that the server stop.
   *
   * @returns
   *        A promise that resolves to `true` when the server reports that it
   *        has stopped.
   *        A server that stays available returns `false`.
   */
  stop(): Promise<boolean>;
}
