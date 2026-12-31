import type { IZDatabaseMemory } from "@zthun/dalmart-db";

/**
 * Stores JSON-encoded values in a `Storage` object such as `localStorage` or
 * `sessionStorage`.
 */
export class ZDatabaseStorage implements IZDatabaseMemory {
  /**
   * Initializes a new instance of this object.
   *
   * @param _storage -
   *        The storage area to use for reads, writes, and deletes.
   */
  public constructor(private _storage: Storage) {}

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
   *        The promise rejects if the stored value is invalid JSON or the storage operation fails.
   */
  public async read<T>(key: string, fallback?: T): Promise<T | null> {
    const data = this._storage.getItem(key);

    if (data == null && fallback != null) {
      const serialized = JSON.stringify(fallback);
      this._storage.setItem(key, serialized);
      return Promise.resolve(fallback);
    }

    if (data == null) {
      return Promise.resolve(null);
    }

    const deserialized = JSON.parse(data) as T;
    return Promise.resolve(deserialized);
  }

  /**
   * Stores a value under a key in the supplied storage area.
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
   *        The promise rejects if the storage operation fails.
   */
  public async upsert<T>(key: string, value: T) {
    const serialized = JSON.stringify(value);
    this._storage.setItem(key, serialized);
    return Promise.resolve(value);
  }

  /**
   * Deletes a key from the supplied storage area.
   *
   * @param key -
   *        The key to delete. Omit it to clear all keys in the supplied
   *        storage area.
   *
   * @returns
   *        A promise that resolves after the key is removed or the storage
   *        area is cleared. It rejects if the storage operation fails.
   */
  public async delete(key?: string) {
    if (key == null) {
      this._storage.clear();
    } else {
      this._storage.removeItem(key);
    }

    return Promise.resolve();
  }
}
