# MongoDB Query Conversion

Internal helpers that translate Dalmart filters and sort criteria from
`@zthun/helpful-query` into MongoDB query objects. Filter conversion maps
string-matching operators to case-insensitive regular expressions and null-check
operators to field-existence checks.
