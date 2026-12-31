import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

/**
 * Reads a JSON file synchronously.
 *
 * @typeParam T -
 *        The expected JSON shape, which is not validated at runtime.
 *
 * @param url -
 *        The file path to read.
 *
 * @returns
 *        The parsed value or an empty object if reading or parsing fails.
 */
export function tryReadJson<T = unknown>(url: string): T {
  try {
    // We have to use sync file reads to make sure that concurrent reads are
    // synchronized.
    const buffer = readFileSync(url);
    return JSON.parse(buffer.toString());
  } catch {
    return {} as T;
  }
}

/**
 * Writes a JSON file, creating missing parent directories.
 *
 * @typeParam T -
 *        The type of the value to serialize.
 *
 * @param content -
 *        The JSON-serializable value to write.
 * @param url -
 *        The destination file path.
 *
 * @throws
 *        An error if serialization, directory creation, or writing fails.
 */
export function writeJson<T = unknown>(content: T, url: string): void {
  const dir = dirname(url);
  mkdirSync(dir, { recursive: true });
  const data = JSON.stringify(content, undefined, 2);
  writeFileSync(url, data, { flag: "w+" });
}
