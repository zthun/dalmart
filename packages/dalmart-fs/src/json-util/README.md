# JSON File Utilities

Internal helpers for reading and writing JSON files and representing documents
with an optional `_id`. JSON reads fall back to an empty object when a file
cannot be read or parsed. Writes create the parent directory if needed.
