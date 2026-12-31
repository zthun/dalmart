import type { IZDataRequest, IZFilter } from "@zthun/helpful-query";

/**
 * Provides bulk document operations on named collections.
 */
export interface IZDatabaseDocument {
  /**
   * Counts documents in a collection.
   *
   * @param source -
   *        The collection name.
   * @param scope -
   *        An optional filter. Omit it to count all documents in the
   *        collection.
   *
   * @returns
   *        A promise that resolves to the number of matching documents or
   *        rejects if the collection cannot be queried.
   */
  count(source: string, scope?: IZFilter): Promise<number>;

  /**
   * Inserts a batch of documents into a collection.
   *
   * @typeParam T -
   *        The shape of each input and returned document.
   *
   * @param source -
   *        The collection name.
   * @param template -
   *        The documents to insert. Pass a one-element array to insert a
   *        single document.
   *
   * @returns
   *        A promise that resolves to the inserted documents, including any
   *        generated identifiers. It rejects if insertion fails, for example
   *        because an identifier already exists.
   */
  create<T>(source: string, template: T[]): Promise<T[]>;

  /**
   * Updates fields on matching documents.
   *
   * @typeParam T -
   *        The full document shape from which the update selects fields.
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
   *        reports as updated. It rejects if the changes cannot be applied.
   */
  update<T>(
    source: string,
    template: Partial<T>,
    scope?: IZFilter,
  ): Promise<number>;

  /**
   * Reads documents from a collection.
   *
   * @typeParam T -
   *        The expected shape of each result, without runtime validation.
   *
   * @param source -
   *        The collection name.
   * @param request -
   *        Optional filter, sort, and pagination settings. Omit it to read the
   *        entire collection.
   *
   * @returns
   *        A promise that resolves to the requested documents or rejects
   *        if the query fails.
   */
  read<T>(source: string, request?: IZDataRequest): Promise<T[]>;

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
   *        A promise that resolves to the number of deleted documents or
   *        rejects if deletion fails.
   */
  delete(source: string, scope?: IZFilter): Promise<number>;
}
