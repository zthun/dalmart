/**
 * Provides key-value operations for stores such as Redis, browser storage, and
 * JSON files.
 */
export interface IZDatabaseMemory {
  /**
   * Reads the value stored under a key.
   *
   * @typeParam T -
   *        The expected stored value type, without runtime validation.
   *
   * @param key -
   *        The key to retrieve.
   *
   * @returns
   *        A promise that resolves to the value, or `null` if the key is
   *        missing. It rejects if the backend cannot retrieve the value.
   */
  read<T>(key: string): Promise<T | null>;

  /**
   * Reads the value stored under a key or returns a fallback for a missing key.
   *
   * Whether the fallback is saved depends on the backend.
   *
   * @typeParam T -
   *        The type shared by the stored value and the fallback.
   *
   * @param key -
   *        The key to retrieve.
   * @param fallback -
   *        The value to return if the key is missing.
   *
   * @returns
   *        A promise that resolves to the stored value or the fallback.
   *        It rejects if reading or saving the fallback fails.
   */
  read<T>(key: string, fallback: T): Promise<T>;

  /**
   * Creates or replaces the value associated with a key.
   *
   * @typeParam T -
   *        The type of the value written and returned.
   *
   * @param key -
   *        The key to write.
   * @param value -
   *        The value to store, in a format supported by the backend.
   *
   * @returns
   *        A promise that resolves to the value written or rejects if the
   *        backend cannot store it.
   */
  upsert<T>(key: string, value: T): Promise<T>;

  /**
   * Deletes a key or clears the store.
   *
   * @param key -
   *        The key to delete. Omit it to clear all keys in the underlying
   *        store.
   *
   * @returns
   *        A promise that resolves when deletion completes or rejects if
   *        the backend cannot delete the key or clear the store.
   */
  delete(key?: string): Promise<void>;
}
