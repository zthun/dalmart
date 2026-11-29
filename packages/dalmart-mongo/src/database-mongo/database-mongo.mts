import type {
  IZDatabaseDocument,
  IZDatabaseDocumentCollection,
  IZDatabaseOptions,
} from "@zthun/dalmart-db";
import {
  ZDatabaseDocumentCollectionBuilder,
  ZDatabaseOptionsBuilder,
} from "@zthun/dalmart-db";
import { createGuid } from "@zthun/helpful-fn";
import type { IZDataRequest, IZFilter } from "@zthun/helpful-query";
import type { Collection, Document, MongoClientOptions } from "mongodb";
import { MongoClient } from "mongodb";

import { toFilter } from "../convert/to-filter.mjs";
import { toSort } from "../convert/to-sort.mjs";

/**
 * Reads and writes MongoDB documents. Each operation opens and closes its own
 * connection.
 */
export class ZDatabaseMongo implements IZDatabaseDocument {
  private _options = new ZDatabaseOptionsBuilder().build();

  /**
   * Initializes a new instance of this object.
   *
   * @param options -
   *        The connection URL, database name, and server selection timeout in
   *        milliseconds.
   */
  public constructor(options: IZDatabaseOptions) {
    this._options = new ZDatabaseOptionsBuilder().copy(options).build();
  }

  /**
   * Gets a copy of the supplied connection options.
   *
   * @returns
   *        A copy of the options passed to the constructor.
   */
  public get $options(): IZDatabaseOptions {
    return new ZDatabaseOptionsBuilder().copy(this._options).build();
  }

  /**
   * Gets the MongoDB connection URL.
   *
   * @returns
   *        The configured URL, or `mongodb://127.0.0.1:32769` by default.
   */
  public get $url(): string {
    return this._options.url || "mongodb://127.0.0.1:32769";
  }

  /**
   * Gets the MongoDB database name.
   *
   * @returns
   *        The configured database name, or `default-collection` by default.
   */
  public get $database(): string {
    return this._options.database || "default-collection";
  }

  /** {@inheritDoc IZDatabaseDocument.count} */
  public count(
    source: string | IZDatabaseDocumentCollection,
    scope?: IZFilter,
  ): Promise<number> {
    return this._do(source, async (docs: Collection<any>) => {
      const aggregate: Document[] = this._createCullAggregate(source, scope);
      aggregate.push({ $group: { _id: null, n: { $sum: 1 } } });
      const [result] = await docs.aggregate(aggregate).toArray();
      return result?.n ?? 0;
    });
  }

  /**
   * Inserts documents into MongoDB and retrieves the inserted records.
   *
   * @param source -
   *        The collection name.
   * @param template -
   *        The documents to insert. A GUID is assigned when a document has no
   *        truthy `_id`.
   *
   * @returns
   *        A promise that resolves to the inserted documents. An empty batch
   *        resolves to an empty array.
   *
   * @throws
   *        The promise rejects if the MongoDB operation fails, for example
   *        because an ID already exists.
   */
  public create<T>(source: string, template: T[]): Promise<T[]> {
    if (template.length === 0) {
      return Promise.resolve([]);
    }

    return this._do(source, async (docs: Collection<any>) => {
      const withIds = template.map((t: any) => ({
        ...t,
        _id: t._id || createGuid(),
      }));
      const result = await docs.insertMany(withIds);
      const ids = Object.keys(result.insertedIds).map(
        (index) => result.insertedIds[index],
      );
      const items = await docs.find({ _id: { $in: ids } }).toArray();
      return items as T[];
    });
  }

  /**
   * Sets fields on matching MongoDB documents.
   *
   * @param source -
   *        The collection name.
   * @param template -
   *        The fields and values to set.
   * @param scope -
   *        An optional filter. Omit it to update the entire collection.
   *
   * @returns
   *        A promise that resolves to the number of documents MongoDB
   *        modified.
   *
   * @throws
   *        The promise rejects if the MongoDB operation fails.
   */
  public update<T>(
    source: string,
    template: Partial<T>,
    scope?: IZFilter,
  ): Promise<number> {
    return this._do(source, async (docs: Collection<any>) => {
      const result = await docs.updateMany(toFilter(scope), {
        $set: template,
      });
      return result.modifiedCount;
    });
  }

  /** {@inheritDoc IZDatabaseDocument.read} */
  public read<T>(
    source: string | IZDatabaseDocumentCollection,
    request?: IZDataRequest,
  ): Promise<T[]> {
    return this._do(source, async (docs: Collection<any>) => {
      const aggregate: any[] = this._createCullAggregate(
        source,
        request?.filter,
      );

      if (request?.sort?.length) {
        aggregate.push({ $sort: toSort(request.sort) });
      }

      if (request?.size && request.size < Infinity) {
        const _page = request?.page || 1;
        const page = Math.max(0, _page - 1);
        const take = request.size;
        aggregate.push({ $skip: page * take });
        aggregate.push({ $limit: take });
      }

      return docs.aggregate<any>(aggregate).toArray();
    });
  }

  /** {@inheritDoc IZDatabaseDocument.delete} */
  public delete(source: string, scope?: IZFilter): Promise<number> {
    return this._do(source, async (docs: Collection<any>) => {
      const result = await docs.deleteMany(toFilter(scope));
      return result.deletedCount;
    });
  }

  private _createCullAggregate(
    source: string | IZDatabaseDocumentCollection,
    filter?: IZFilter,
  ): Document[] {
    const aggregate: Document[] = [];

    const _source =
      typeof source === "string"
        ? new ZDatabaseDocumentCollectionBuilder(source).build()
        : source;

    _source.join.forEach((j) =>
      aggregate.push({
        $lookup: {
          from: j.target,
          localField: j.local,
          foreignField: j.foreign,
          as: j.as,
        },
      }),
    );

    if (filter) {
      aggregate.push({ $match: toFilter(filter) });
    }

    return aggregate;
  }

  private async _do<T>(
    collection: string | IZDatabaseDocumentCollection,
    fn: (col: Collection) => Promise<T>,
  ) {
    const options: MongoClientOptions = {};

    if (this._options.timeout) {
      options.serverSelectionTimeoutMS = this._options.timeout;
    }

    const client = new MongoClient(this.$url, options);

    try {
      const name =
        typeof collection === "string" ? collection : collection.name;
      const connection = client.connect();
      const conn = await connection;
      const db = conn.db(this.$database);
      const col = db.collection(name);
      const res: T = await fn(col);
      return res;
    } finally {
      // We don't actually need the events, so we can just force close the connection
      // as to not waste time with it.
      await client.close(true);
    }
  }
}
