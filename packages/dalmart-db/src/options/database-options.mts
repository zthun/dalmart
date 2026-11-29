/**
 * Configures a database backend. Each backend determines which options it
 * uses.
 */
export interface IZDatabaseOptions {
  /**
   * The database or storage name.
   */
  database?: string;
  /**
   * The connection URL or file system path, depending on the backend.
   */
  url?: string;
  /**
   * The server selection timeout in milliseconds for backends that support it.
   */
  timeout?: number;
}

/**
 * Builds a database options object.
 */
export class ZDatabaseOptionsBuilder {
  private _options: IZDatabaseOptions;

  /**
   * Initializes a new instance of this object.
   */
  public constructor() {
    this._options = {};
  }

  /**
   * Sets the database or storage name.
   *
   * @param val -
   *        The name to use.
   *
   * @returns
   *        This builder.
   */
  public database(val: string): this {
    this._options.database = val;
    return this;
  }

  /**
   * Sets the database location.
   *
   * @param val -
   *        A connection URL or file system path, depending on the backend.
   *
   * @returns
   *        This builder.
   */
  public url(val: string): this {
    this._options.url = val;
    return this;
  }

  /**
   * Sets the server selection timeout.
   *
   * @param val -
   *        The timeout in milliseconds.
   *
   * @returns
   *        This builder.
   */
  public timeout(val: number): this {
    this._options.timeout = val;
    return this;
  }

  /**
   * Merges new values into the current options.
   *
   * @param other -
   *        The options to add or replace.
   *
   * @returns
   *        This builder.
   */
  public assign(other: Partial<IZDatabaseOptions>): this {
    this._options = Object.assign(this._options, other);
    return this;
  }

  /**
   * Replaces the current options with a copy of the supplied options.
   *
   * @param other -
   *        The options to copy.
   *
   * @returns
   *        This builder.
   */
  public copy(other: IZDatabaseOptions): this {
    this._options = Object.assign({}, other);
    return this;
  }

  /**
   * Builds the options.
   *
   * @returns
   *        A copy of the current options structure.
   */
  public build(): IZDatabaseOptions {
    return { ...this._options };
  }
}
