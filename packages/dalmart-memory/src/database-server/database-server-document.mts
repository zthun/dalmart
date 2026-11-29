import type { IZDatabaseDocument } from "@zthun/dalmart-db";
import { ZDatabaseOptionsBuilder } from "@zthun/dalmart-db";
import { ZDatabaseMongo } from "@zthun/dalmart-mongo";
import { MongoMemoryServer } from "mongodb-memory-server";

import type { IZDatabaseServer } from "./database-server.mjs";

/**
 * Starts a temporary MongoDB process for document database tests.
 */
export class ZDatabaseServerDocument implements IZDatabaseServer<IZDatabaseDocument> {
  private _server: MongoMemoryServer | null;
  private _client: IZDatabaseDocument | null;

  /** {@inheritDoc IZDatabaseServer.running} */
  public running(): Promise<boolean> {
    return Promise.resolve(this._server != null);
  }

  /**
   * Starts a temporary MongoDB process and creates a client for it.
   * Subsequent starts return the existing client until the server stops.
   *
   * @param options -
   *        Optional MongoDB settings. The server supplies the connection URL
   *        using the process address.
   *
   * @returns
   *        A promise that resolves to a client for the temporary instance.
   *
   * @throws
   *        The promise rejects if the MongoDB process cannot start.
   */
  public async start(
    options = new ZDatabaseOptionsBuilder().build(),
  ): Promise<IZDatabaseDocument> {
    if (this._client) {
      return this._client;
    }

    this._server = new MongoMemoryServer();
    await this._server.start(false);
    const { ip, port } = this._server.instanceInfo!;
    const _options = new ZDatabaseOptionsBuilder()
      .copy(options)
      .url(`mongodb://${ip}:${port}`)
      .build();
    this._client = new ZDatabaseMongo(_options);
    return this._client;
  }

  /**
   * Stops the temporary MongoDB process and requests cleanup.
   *
   * @returns
   *        A promise that resolves to the stop status, or `true` if no server
   *        exists.
   *
   * @throws
   *        The promise rejects if stopping or cleaning up the server fails.
   */
  public async stop(): Promise<boolean> {
    if (!this._server) {
      return true;
    }

    const killed = await this._server.stop({ doCleanup: true });
    this._server = null;
    this._client = null;
    return killed;
  }
}
