import type { IZDatabaseMemory } from "@zthun/dalmart-db";
import { ZDatabaseStorage } from "@zthun/dalmart-storage";

import type { IZDatabaseServer } from "./database-server.mjs";

/**
 * Provides an in-memory `Storage` implementation for key-value database tests.
 * Clients from the same server share its contents.
 */
export class ZDatabaseServerMemory
  implements Storage, IZDatabaseServer<IZDatabaseMemory>
{
  private _dictionary: Record<string, string> = {};

  /**
   * Counts the keys in this server's in-memory store.
   *
   * @returns
   *        The current number of keys, or zero when the store is empty.
   */
  public get length() {
    return Object.keys(this._dictionary).length;
  }

  /**
   * Removes all entries from this server.
   */
  public clear(): void {
    this._dictionary = {};
  }

  /**
   * Reads a stored string.
   *
   * @param key -
   *        The key to retrieve.
   *
   * @returns
   *        The stored string, or `null` if the key is missing.
   */
  public getItem(key: string): string | null {
    return Object.prototype.hasOwnProperty.call(this._dictionary, key)
      ? this._dictionary[key]
      : null;
  }

  /**
   * Gets a key by its position in the order returned by `Object.keys`.
   *
   * @param index -
   *        The zero-based key index.
   *
   * @returns
   *        The key at that position, or `null` if the index is at or beyond
   *        the end.
   */
  public key(index: number): string | null {
    const keys = Object.keys(this._dictionary);
    return index < keys.length ? keys[index] : null;
  }

  /**
   * Removes a stored entry.
   *
   * @param key -
   *        The key to delete.
   */
  public removeItem(key: string): void {
    delete this._dictionary[key];
  }

  /**
   * Creates or replaces a stored string.
   *
   * @param key -
   *        The key to write.
   * @param value -
   *        The string to store.
   */
  public setItem(key: string, value: string): void {
    this._dictionary[key] = value;
  }

  /**
   * Reports the availability of the in-process store.
   *
   * @returns
   *        A promise that always resolves to `true`.
   */
  public running(): Promise<boolean> {
    return Promise.resolve(true);
  }

  /**
   * Creates a new database client backed by this server's storage.
   *
   * @returns
   *        A promise that resolves to the client.
   */
  public start(): Promise<IZDatabaseMemory> {
    return Promise.resolve(new ZDatabaseStorage(this));
  }

  /**
   * Leaves the server available with its current contents. Call `clear()` to
   * reset the store.
   *
   * @returns
   *        A promise that always resolves to `false`.
   */
  public stop(): Promise<boolean> {
    return Promise.resolve(false);
  }
}
