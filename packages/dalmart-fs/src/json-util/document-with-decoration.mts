/**
 * Describes the identifier field used for file-backed documents.
 */
export interface IZDocumentWithId {
  /**
   * The identifier used to name the document file.
   */
  _id?: string;
}

/**
 * A document shape augmented with an optional file identifier.
 *
 * @typeParam T -
 *        The application document before adding the file identifier.
 */
export type ZDocumentWithDecoration<T> = T & IZDocumentWithId;
