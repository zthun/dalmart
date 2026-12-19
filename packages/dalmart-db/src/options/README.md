# Database Options

Configure a backend with a database name, a URL or file system path, and a
timeout in milliseconds. The backend determines which options it uses. SQLite
uses `url` for the file path and `timeout` for the time to wait on a database
lock. Omit `url` for an in-memory SQLite database. Call `build()` to take a
snapshot of the current builder settings.

## Exports

| Export                                              | Kind      | Description                           |
| --------------------------------------------------- | --------- | ------------------------------------- |
| [`IZDatabaseOptions`](./database-options.mts)       | Interface | Describes optional database settings. |
| [`ZDatabaseOptionsBuilder`](./database-options.mts) | Class     | Builds and copies database options.   |
