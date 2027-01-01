// Compile-only checks for the public dialect API. Run with `yarn check`.
// This is mostly for play to try and make sure that intellisense works
// with the types.
import type { IZSqlDialect } from "@zthun/dalmart-db";
import { ZSql } from "@zthun/dalmart-db";
import { ZFilterBinaryBuilder, ZSortBuilder } from "@zthun/helpful-query";

import type { IZSchemaPokedex } from "../src/database-relational/schema.mjs";

declare const db: IZSqlDialect<IZSchemaPokedex>;

const pokemon = db.from("pokemon");
pokemon.select(["name", "pokemon.id"]).select("*");
pokemon.select(ZSql.count("*"));
// @ts-expect-error An output alias cannot hide an unknown count column.
pokemon.select(ZSql.count("type_id").as("total"));
// @ts-expect-error Unknown table.
db.from("pokemon_type");
db.from(ZSql.source("pokemon_types").as("pt"));
// @ts-expect-error Columns must belong to the selected table.
pokemon.select(["name", "type_id"]);
// @ts-expect-error The table is outside the query scope.
pokemon.select("types.id");

const p = ZSql.source("pokemon").as("p");
const pt = ZSql.source("pokemon_types").as("pt");
// @ts-expect-error Two sources may not share an alias.
ZSql.table(p).cross(ZSql.source("types").as("p"));
ZSql.table(p).inner(ZSql.source("pokemon").as("other"), "other.id", "p.id");
const links = ZSql.table(pt).left(p, "pt.pokemon_id", "p.id");
const joined = db.from(links.inner("types", "pt.type_id", "types.id"));
joined.select(["pt.type_id", "p.name", "types.name", "nickname"]);
joined.select([ZSql.count(), ZSql.count("p.name").as("names")]);
// @ts-expect-error The count column must use the visible table alias.
joined.select(ZSql.count("pokemon.id"));
// @ts-expect-error Both pokemon and types declare name.
joined.select(ZSql.count("name"));
// @ts-expect-error The alias replaces the original name.
joined.select(ZSql.source("pokemon.id").as("pokemon_id"));
// @ts-expect-error Both pokemon and types declare name.
joined.select("name");
// @ts-expect-error The link table has no id.
joined.select("pt.id");
// @ts-expect-error A table may not reference a future join.
ZSql.table(p).left(pt, "types.id", "pt.type_id");
// @ts-expect-error The link column is type_id, not types_id.
db.from(ZSql.table(pt).left("types", "pt.types_id", "types.id"));
const wrongTable = ZSql.table(pt).left(
  ZSql.source("pokemon_types").as("p"),
  "pt.pokemon_id",
  "p.id",
);
// @ts-expect-error The alias p refers to the wrong table.
db.from(wrongTable);
// @ts-expect-error Even a cross join needs a known table.
db.from(ZSql.table("pokemon").cross("missing"));

const named = joined
  .select(ZSql.source("p.name").as("pokemon_name"))
  .page(1, 2);
const sort = new ZSortBuilder().ascending("pokemon_name").build();
const filter = new ZFilterBinaryBuilder()
  .subject("p.id")
  .equal()
  .value(1n)
  .build();

named.filter(filter).sort(sort);

const insert = db.insert("pokemon");
insert.values([
  { id: 1n, name: "one" },
  { id: 2n, name: "two", nickname: null },
]);
// @ts-expect-error Unknown insert target.
db.insert("missing");
// @ts-expect-error Required column missing.
insert.values({ id: 1n });
// @ts-expect-error The id must be a bigint.
insert.values([{ id: "1", name: "one" }]);
// @ts-expect-error Unknown insert column.
insert.values({ id: 1n, name: "one", extra: 2 });
