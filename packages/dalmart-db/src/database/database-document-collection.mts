/**
 * Identifies a document collection and its left outer joins.
 *
 * @deprecated
 *        Support for this will be remove in 2.0.  For join support,
 *        use a relational database instead.  Document databases aren't
 *        great for relational data.  
 */
export interface IZDatabaseDocumentCollection {
  /**
   * The collection name.
   */
  name: string;
  /**
   * The joins in execution order. Each join matches the `local` field
   * in the source against the `foreign` field in the `target` collection.
   * The `as` field names the property that receives the matches.
   */
  join: Array<{ target: string; local: string; foreign: string; as: string }>;
}

/**
 * Builds a collection descriptor for reads and counts on backends that support
 * joins.
 *
 * @example
 *
 * ```ts
 * const books = new ZDatabaseDocumentCollectionBuilder("books")
 *   .join("authors", "authorId", "_id", "authors")
 *   .build();
 * const results = await database.read(books);
 * ```
 */
export class ZDatabaseDocumentCollectionBuilder {
  private _collection: IZDatabaseDocumentCollection;

  /**
   * Initializes a new instance of this object.
   *
   * @param name -
   *        The name of the collection.
   */
  public constructor(name: string) {
    this._collection = {
      name,
      join: [],
    };
  }

  /**
   * Appends a left outer join.
   *
   * @param target -
   *        The collection to join.
   * @param local -
   *        The field to match in the source collection.
   * @param foreign -
   *        The field to match in the target collection.
   * @param as -
   *        The property that receives the matching documents.
   *
   * @returns
   *        This builder.
   */
  public join(target: string, local: string, foreign: string, as: string) {
    this._collection.join = this._collection.join.concat({
      target,
      local,
      foreign,
      as,
    });
    return this;
  }

  /**
   * Builds a snapshot of the collection descriptor.
   *
   * @returns
   *        A deep copy of the descriptor and its joins.
   */
  public build() {
    return structuredClone(this._collection);
  }
}
