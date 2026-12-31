import type { IZDatabaseMemory, IZDatabaseOptions } from "@zthun/dalmart-db";

import { tryReadJson, writeJson } from "../json-util/json-io.mjs";

/**
 * Stores key-value data in one JSON file. The first read loads the file into
 * memory, and subsequent writes replace the file with the updated object.
 */
export class ZDatabaseJsonFile implements IZDatabaseMemory {
  private _content: Promise<unknown>;

  /**
   * Initializes a new instance of this object.
   *
   * @param _options -
   *        The `url` option supplies the path to the JSON file.
   */
  public constructor(private readonly _options: IZDatabaseOptions) {}

  /**
   * Reads a value from the file-backed store.
   *
   * @typeParam T -
   *        The expected type of the parsed value at this key.
   *
   * @param key -
   *        The key to retrieve.
   *
   * @returns
   *        A promise that resolves to the stored value, or `null` if the key
   *        is missing.
   *
   * @throws
   *        The promise rejects if the file path is missing.
   */
  public read<T>(key: string): Promise<T | null>;
  /**
   * Reads a value and uses a fallback for a missing key. Reads leave the file
   * unchanged.
   *
   * @typeParam T -
   *        The type shared by the parsed value and the fallback.
   *
   * @param key -
   *        The key to retrieve.
   * @param fallback -
   *        The value to return if the key is missing.
   *
   * @returns
   *        A promise that resolves to the stored value or the fallback.
   *
   * @throws
   *        The promise rejects if the file path is missing.
   */
  public read<T>(key: string, fallback: T): Promise<T>;

  public async read<T>(key: string, fallback?: T): Promise<T | null> {
    const content = await this._read();

    if (!Object.prototype.hasOwnProperty.call(content, key)) {
      return fallback === undefined ? null : fallback;
    }

    return content[key];
  }

  /**
   * Sets a key and writes the updated object to the JSON file.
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
   *        The promise rejects if the file path is missing or the write fails.
   */
  public async upsert<T>(key: string, value: T): Promise<T> {
    const content = await this._read();
    content[key] = value;
    this._write(content);
    return value;
  }

  /**
   * Deletes a key and writes the updated object to the JSON file.
   *
   * @param key -
   *        The key to delete. An omitted or empty key clears the file-backed
   *        store.
   *
   * @returns
   *        A promise that resolves after the updated store is written to
   *        disk. It rejects if the file path is missing or the write fails.
   */
  public async delete(key?: string): Promise<void> {
    let content = await this._read();

    if (key) {
      delete content[key];
    } else {
      content = {};
    }

    this._write(content);
  }

  private _url(): string {
    const { url } = this._options;

    if (url == null) {
      throw new Error("Options url is required");
    }

    return url;
  }

  private _read(): Promise<any> {
    if (this._content != null) {
      return this._content;
    }

    const url = this._url();
    this._content = Promise.resolve(tryReadJson(url));
    return this._content;
  }

  private _write(content: unknown): void {
    const url = this._url();
    writeJson(content, url);
    this._content = Promise.resolve(content);
  }
}
