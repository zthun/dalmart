import type { IZDatabaseMemory, IZDatabaseOptions } from "@zthun/dalmart-db";
import localforage from "localforage";

/**
 * Stores key-value data in the browser through the shared localForage
 * instance.
 */
export class ZDatabaseForage implements IZDatabaseMemory {
  /**
   * Initializes a new instance of this object.
   *
   * @param options -
   *        The `database` option configures the name of the shared localForage
   *        store.
   */
  public constructor(options: IZDatabaseOptions) {
    localforage.config({
      name: options.database,
    });
  }

  /**
   * Reads a value and stores a non-null fallback when the key is missing.
   *
   * @typeParam T -
   *        The expected type of the stored value and optional fallback.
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
   *        The promise rejects if the localForage operation fails.
   */
  public async read<T>(key: string, fallback?: T): Promise<T | null> {
    const data = await localforage.getItem<T>(key);

    if (data == null && fallback != null) {
      await localforage.setItem(key, fallback);
      return Promise.resolve(fallback);
    }

    if (data == null) {
      return Promise.resolve(null);
    }

    return data;
  }

  /**
   * Stores a value under a key in the configured localForage store.
   *
   * @typeParam T -
   *        The value type supported by the active localForage driver.
   *
   * @param key -
   *        The key to write.
   * @param value -
   *        A value supported by the active localForage driver.
   *
   * @returns
   *        A promise that resolves to the supplied value.
   *
   * @throws
   *        The promise rejects if the localForage operation fails.
   */
  public async upsert<T>(key: string, value: T) {
    await localforage.setItem(key, value);
    return value;
  }

  /**
   * Deletes a key from the configured localForage store.
   *
   * @param key -
   *        The key to delete. Omit it to clear all keys in the configured
   *        localForage store.
   *
   * @returns
   *        A promise that resolves when localForage removes the key or
   *        clears the store. It rejects if the operation fails.
   */
  public async delete(key?: string) {
    if (key == null) {
      await localforage.clear();
    } else {
      await localforage.removeItem(key);
    }
  }
}
