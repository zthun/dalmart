import type { IZDatabaseMemory, IZDatabaseOptions } from "@zthun/dalmart-db";
import type { RedisClientType } from "redis";
import { createClient } from "redis";

/**
 * Stores JSON-encoded values in Redis. Each operation connects and disconnects
 * the client.
 */
export class ZDatabaseRedis implements IZDatabaseMemory {
  private _client: RedisClientType;

  /**
   * Initializes a new instance of this object.
   *
   * @param options -
   *        The `url` option supplies the Redis connection URL.
   */
  public constructor(options: IZDatabaseOptions) {
    this._client = createClient({
      url: options.url,
    });
  }

  /**
   * Reads a value and stores a non-null fallback when the key is missing.
   *
   * @typeParam T -
   *        The expected type of the parsed JSON value and optional fallback.
   *
   * @param key -
   *        The key to retrieve.
   * @param fallback -
   *        The optional value to store and return when the key is missing.
   *
   * @returns
   *        A promise that resolves to the stored value, the fallback, or
   *        `null`.
   *
   * @throws
   *        The promise rejects if the stored value is invalid JSON or the Redis operation fails.
   */
  public read<T>(key: string, fallback?: T): Promise<T | null> {
    return this._do(async () => {
      let data = await this._client.get(key);

      if (data == null && fallback != null) {
        const fb = JSON.stringify(fallback);
        await this._client.set(key, fb);
        data = fb;
      }

      if (data == null) {
        return null;
      }

      return JSON.parse(data) as T;
    });
  }

  /**
   * Stores a value under a key in the selected Redis database.
   *
   * @typeParam T -
   *        The JSON-serializable value type written and returned.
   *
   * @param key -
   *        The key to write.
   * @param value -
   *        The JSON-serializable value to store.
   *
   * @returns
   *        A promise that resolves to the supplied value.
   *
   * @throws
   *        The promise rejects if the Redis operation fails.
   */
  public upsert<T>(key: string, value: T): Promise<T> {
    return this._do(async () => {
      const v = JSON.stringify(value);
      await this._client.set(key, v);
      return value;
    });
  }

  /**
   * Deletes a key from the selected Redis database.
   *
   * @param key -
   *        The key to delete. Omit it to clear all keys in the selected Redis
   *        database.
   *
   * @returns
   *        A promise that resolves when Redis finishes deleting the selected
   *        keys or rejects if the operation fails.
   */
  public delete(key?: string): Promise<void> {
    return this._do(async () => {
      if (key == null) {
        const keys = await this._client.keys("*");
        await this._client.del(keys);
      } else {
        await this._client.del([key]);
      }
    });
  }

  private async _do<T>(fn: () => Promise<T>) {
    try {
      await this._client.connect();
      return await fn();
    } finally {
      await this._client.disconnect();
    }
  }
}
