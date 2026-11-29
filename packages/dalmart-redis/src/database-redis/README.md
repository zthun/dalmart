# Redis Key-Value Database

Store JSON-encoded values in Redis. Set `url` to the Redis connection URL. The
adapter connects and disconnects for each operation. A read with a non-null
fallback saves that value when the key is missing. Calling `delete()` without a
key deletes all keys in the selected Redis database.

## Exports

| Export                                   | Kind  | Description                                    |
| ---------------------------------------- | ----- | ---------------------------------------------- |
| [`ZDatabaseRedis`](./database-redis.mts) | Class | Implements key-value operations against Redis. |
