# localForage Storage

Store key-value data in a browser through localForage. Set the `database` option
to configure the shared localForage instance's name. A read with a non-null
fallback saves that value when the key is missing. Calling `delete()` without a
key clears the configured store.

## Exports

| Export                                     | Kind  | Description                                       |
| ------------------------------------------ | ----- | ------------------------------------------------- |
| [`ZDatabaseForage`](./database-forage.mts) | Class | Implements key-value storage through localForage. |
