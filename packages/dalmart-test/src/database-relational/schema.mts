import type { ZNullable } from "@zthun/helpful-fn";

export interface IZTablePokemon {
  id: bigint;
  name: string;
  nickname: ZNullable<string>;
}

export interface IZTableTypes {
  id: bigint;
  name: string;
}

export interface IZTablePokemonTypes {
  pokemon_id: bigint;
  type_id: bigint;
}

export interface IZSchemaPokedex {
  pokemon: IZTablePokemon;
  types: IZTableTypes;
  pokemon_types: IZTablePokemonTypes;
}
