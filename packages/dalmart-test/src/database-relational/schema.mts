import type { ZNullable } from "@zthun/helpful-fn";

/** A Pokémon in the relational test fixtures. */
export interface IZTablePokemon {
  /** Primary key used by the link table. */
  id: bigint;
  /** Species name used in filter and sort tests. */
  name: string;
  /** Optional name used to distinguish null values from empty strings. */
  nickname: ZNullable<string>;
}

/** A type that can be associated with multiple Pokémon. */
export interface IZTableTypes {
  /** Primary key used by the link table. */
  id: bigint;
  /** Type label returned by join queries. */
  name: string;
}

/** One association between a Pokémon and a type. */
export interface IZTablePokemonTypes {
  /** References `pokemon.id`. */
  pokemon_id: bigint;
  /** References `types.id`. */
  type_id: bigint;
}

/** Table map used to type-check the shared relational queries. */
export interface IZSchemaPokedex {
  /** Pokémon seeded for each test. */
  pokemon: IZTablePokemon;
  /** Types used in join tests. */
  types: IZTableTypes;
  /** Many-to-many links between Pokémon and types. */
  pokemon_types: IZTablePokemonTypes;
}
