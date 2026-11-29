import { accessSync, rmSync } from "node:fs";
import { resolve } from "node:path";

import type {
  IZDatabaseDocument,
  IZDatabaseDocumentCollection,
  IZDatabaseOptions,
} from "@zthun/dalmart-db";
import { createGuid } from "@zthun/helpful-fn";
import type {
  IZDataRequest,
  IZDataSource,
  IZFilter,
} from "@zthun/helpful-query";
import {
  ZDataFilterFields,
  ZDataMatchAlways,
  ZDataMatchOptional,
  ZDataRequestBuilder,
  ZDataSourceStatic,
  ZDataSourceStaticOptionsBuilder,
} from "@zthun/helpful-query";
import { sync } from "glob";
import { groupBy, toPairs } from "lodash-es";

import type { ZDocumentWithDecoration } from "../json-util/document-with-decoration.mjs";
import { tryReadJson, writeJson } from "../json-util/json-io.mjs";

/**
 * Stores collections in subdirectories, with one JSON file per document.
 * Use collection names as strings when reading or counting documents.
 */
export class ZDatabaseJsonFolder implements IZDatabaseDocument {
  private readonly _staticOptions = new ZDataSourceStaticOptionsBuilder()
    .search(new ZDataMatchAlways())
    .filter(new ZDataMatchOptional(new ZDataFilterFields()))
    .build();
  private readonly _sources: Record<string, ZDataSourceStatic<any>> = {};

  /**
   * Initializes a new instance of this object.
   *
   * @param _options -
   *        The `url` option supplies the root directory path.
   */
  public constructor(private readonly _options: IZDatabaseOptions) {}

  /**
   * Counts documents in a file-backed collection.
   *
   * @param source -
   *        The collection name as a string.
   * @param scope -
   *        An optional filter. Omit it to count the entire collection.
   *
   * @returns
   *        A promise that resolves to the number of matching documents.
   *
   * @throws
   *        The promise rejects if a collection descriptor includes a `join`
   *        array or the root path is missing.
   */
  public async count(
    source: string | IZDatabaseDocumentCollection,
    scope?: IZFilter,
  ): Promise<number> {
    const dataSource = this._read(source);
    const request = new ZDataRequestBuilder().filter(scope).build();
    return dataSource.count(request);
  }

  /**
   * Writes one JSON file for each document in a batch.
   *
   * @param source -
   *        The collection name.
   * @param template -
   *        The documents to insert. A GUID is assigned when a document has no
   *        truthy `_id`.
   *
   * @returns
   *        A promise that resolves to the inserted documents, including their
   *        identifiers.
   *
   * @throws
   *        The promise rejects if IDs are duplicated within the batch or
   *        already exist, or if writing fails.
   */
  public async create<T>(source: string, template: T[]): Promise<T[]> {
    this._read(source);
    const withIds: Array<ZDocumentWithDecoration<T>> = template.map(
      (t: any) => ({ ...t, _id: t._id || createGuid() }),
    );

    let duplicates = withIds
      .filter((t) => {
        try {
          accessSync(this._file(source, t));
          return true;
        } catch {
          return false;
        }
      })
      .map((t) => t._id);

    if (duplicates.length > 0) {
      const err = new Error(
        `Duplicate ids detected, [${duplicates.join(", ")}].  Use update instead`,
      );
      return Promise.reject(err);
    }

    duplicates = toPairs(groupBy(withIds, (t) => t._id))
      .filter(([, v]) => v.length > 1)
      .map(([k]) => k);

    if (duplicates.length > 0) {
      const list = duplicates.join(", ");
      const msg = `Duplicate keys detected in template set, [${list}].  Make sure all id fields are unique.`;
      const err = new Error(msg);
      return Promise.reject(err);
    }

    const written = withIds.map((t: any) => {
      const path = this._file(source, t);
      writeJson(t, path);
      return t as T;
    });

    for (const v of written) {
      this._sources[source] = await this._sources[source].insert(v);
    }

    return Promise.resolve(written);
  }

  /**
   * Merges new field values into matching documents.
   *
   * @param source -
   *        The collection name.
   * @param template -
   *        The fields to set. Omit `_id` to preserve the document filenames.
   * @param scope -
   *        An optional filter. Omit it to update the entire collection.
   *
   * @returns
   *        A promise that resolves to the number of matching documents.
   *
   * @throws
   *        The promise rejects if the template contains `_id` or writing
   *        fails.
   */
  public async update<T>(
    source: string,
    template: Partial<T>,
    scope?: IZFilter,
  ): Promise<number> {
    const dataSource = this._read(source);
    const request = new ZDataRequestBuilder().filter(scope).build();
    const values = await dataSource.retrieve(request);

    if (Object.prototype.hasOwnProperty.call(template, "_id")) {
      return Promise.reject(
        new Error(
          "You are not allowed to change the _id property on a document.",
        ),
      );
    }

    values.forEach((t) => {
      const path = this._file(source, t);
      const n = Object.assign({}, t, template);
      writeJson(n, path);
    });

    delete this._sources[source];
    return Promise.resolve(values.length);
  }

  /**
   * Reads documents from a file-backed collection.
   *
   * @param source -
   *        The collection name as a string.
   * @param request -
   *        Optional filter, sort, and pagination settings.
   *
   * @returns
   *        A promise that resolves to the requested documents.
   *
   * @throws
   *        The promise rejects if a collection descriptor includes a `join`
   *        array or the root path is missing.
   */
  public async read<T>(
    source: string | IZDatabaseDocumentCollection,
    request?: IZDataRequest,
  ): Promise<T[]> {
    const dataSource = this._read<T>(source);
    const _request = request || new ZDataRequestBuilder().build();
    return dataSource.retrieve(_request);
  }

  /**
   * Removes the JSON files for matching documents.
   *
   * @param source -
   *        The collection name.
   * @param scope -
   *        An optional filter. Omit it to delete every document in the
   *        collection.
   *
   * @returns
   *        A promise that resolves to the number of deleted documents.
   *
   * @throws
   *        The promise rejects if the root path is missing or a file cannot be
   *        removed.
   */
  public async delete(source: string, scope?: IZFilter): Promise<number> {
    const request = new ZDataRequestBuilder().filter(scope).build();
    const dataSource = this._read(source);
    const targets = await dataSource.retrieve(request);
    targets.forEach((t) => rmSync(this._file(source, t), { force: true }));
    delete this._sources[source];
    return targets.length;
  }

  private _folder(source: string): string {
    const { url } = this._options;

    if (url == null) {
      throw new Error("Options url is required");
    }

    return resolve(url, source);
  }

  private _file(source: string, doc: any): string {
    const folder = this._folder(source);
    const { _id } = doc;
    return resolve(folder, `${_id}.json`);
  }

  private _read<T>(
    source: string | IZDatabaseDocumentCollection,
  ): IZDataSource<T> {
    const _source = typeof source === "string" ? source : source.name;

    if (typeof source === "object" && source.join != null) {
      throw new Error(
        "Joins with a file system document database are currently not supported",
      );
    }

    if (Object.prototype.hasOwnProperty.call(this._sources, _source)) {
      return this._sources[_source];
    }

    const path = this._folder(_source);
    const files = sync(`${path}/**/*.json`);
    const contents = files.map((f) => tryReadJson<T>(f));
    this._sources[_source] = new ZDataSourceStatic<T>(
      contents,
      this._staticOptions,
    );
    return this._sources[_source];
  }
}
