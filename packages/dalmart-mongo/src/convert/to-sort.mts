import type { IZSort } from "@zthun/helpful-query";
import { ZSortDirection } from "@zthun/helpful-query";

/**
 * Converts a sort direction to MongoDB's numeric convention.
 *
 * @param dir -
 *        The requested sort direction.
 *
 * @returns
 *        `1` for ascending order or `-1` for descending order.
 */
export function toDir(dir: ZSortDirection) {
  return dir === ZSortDirection.Ascending ? 1 : -1;
}

/**
 * Converts sort criteria into a MongoDB sort document.
 *
 * @param sort -
 *        The fields and directions in order of precedence.
 *
 * @returns
 *        An object mapping each field to its numeric direction, or an
 *        empty object when no criteria are supplied.
 */
export function toSort(sort: IZSort[]) {
  const sorting = {};
  sort.forEach((srt) => (sorting[srt.subject!] = toDir(srt.direction)));
  return sorting;
}
