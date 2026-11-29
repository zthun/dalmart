import type { IZDataRequest, IZFilter } from "@zthun/helpful-query";

import type { IZDatabaseDocumentCollection } from "./database-document-collection.mjs";

/**
 * Provides bulk document operations on named collections.
 */
export interface IZDatabaseDocument {
  /**
   * Counts documents in a collection.
   *
   * @param source -
   *        The collection name or a collection descriptor for a backend that
   *        supports joins.
   * @param scope -
   *        An optional filter. Omit it to count all documents in the
   *        collection.
   *
   * @returns
   *        A promise that resolves to the number of matching documents.
   */
  count(
    source: string | IZDatabaseDocumentCollection,
    scope?: IZFilter,
  ): Promise<number>;

  /**
   * Inserts a batch of documents into a collection.
   *
   * @param source -
   *        The collection name.
   * @param template -
   *        The documents to insert. Pass a one-element array to insert a
   *        single document.
   *
   * @returns
   *        A promise that resolves to the inserted documents, including any
   *        generated identifiers.
   */
  create<T>(source: string, template: T[]): Promise<T[]>;

  /**
   * Updates fields on matching documents.
   *
   * @param source -
   *        The collection name.
   * @param template -
   *        The fields and values to set on each matching document.
   * @param scope -
   *        An optional filter. Omit it to update all documents in the
   *        collection.
   *
   * @returns
   *        A promise that resolves to the number of documents the backend
   *        reports as updated.
   */
  update<T>(
    source: string,
    template: Partial<T>,
    scope?: IZFilter,
  ): Promise<number>;

  /**
   * Reads documents from a collection.
   *
   * @param source -
   *        The collection name or a collection descriptor for a backend that
   *        supports joins.
   * @param request -
   *        Optional filter, sort, and pagination settings. Omit it to read the
   *        entire collection.
   *
   * @returns
   *        A promise that resolves to the requested documents.
   */
  read<T>(
    source: string | IZDatabaseDocumentCollection,
    request?: IZDataRequest,
  ): Promise<T[]>;

  /**
   * Deletes matching documents from a collection.
   *
   * @param source -
   *        The collection name.
   * @param scope -
   *        An optional filter. Omit it to delete all documents in the
   *        collection.
   *
   * @returns
   *        A promise that resolves to the number of deleted documents.
   */
  delete(source: string, scope?: IZFilter): Promise<number>;
}
