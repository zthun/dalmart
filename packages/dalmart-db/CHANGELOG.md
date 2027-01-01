# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [2.2.0](https://github.com/zthun/dalmart/compare/v2.1.1...v2.2.0) (2027-01-01)

### Features

- count aggregation is now supported ([a0abfd6](https://github.com/zthun/dalmart/commit/a0abfd6e31558eb6b4e2a1b6e4d2ac933f718d8a))

## [2.1.1](https://github.com/zthun/dalmart/compare/v2.1.0...v2.1.1) (2026-12-31)

**Note:** Version bump only for package @zthun/dalmart-db

# [2.1.0](https://github.com/zthun/dalmart/compare/v2.0.0...v2.1.0) (2026-12-31)

### Features

- order by uses an IZSort array ([2e478ea](https://github.com/zthun/dalmart/commit/2e478ea2139ddecd02d60e2924b55bafb3cb4a23))
- pagination is supported from the compiler ([eb40cac](https://github.com/zthun/dalmart/commit/eb40cacb6fd8932f24f56b9538d7888d0d80e2e8))
- relational databases can now construct their own dialect builders ([c05d729](https://github.com/zthun/dalmart/commit/c05d7295717096bbdeeab977e349162532b503e9))
- sql source describes an aliased target ([4275f17](https://github.com/zthun/dalmart/commit/4275f172b2f6a926250dec48fda59da7b0b641d7))

# [2.0.0](https://github.com/zthun/dalmart/compare/v1.8.0...v2.0.0) (2026-12-28)

### Code Refactoring

- remove object parameters ([f772ea8](https://github.com/zthun/dalmart/commit/f772ea84505756f9a2388503ec5f2d5be16bae2d))

### Features

- database relational now exposes close ([219d29c](https://github.com/zthun/dalmart/commit/219d29cd2dfa544e737a9acfa4a245e2ff062bb8))
- database-relational now acts as a factory for its migration ([c1a7962](https://github.com/zthun/dalmart/commit/c1a7962eafc267e1ccb990e11e5b5d5d2cd98b6c))
- document collection joins are no longer supported ([eb65ace](https://github.com/zthun/dalmart/commit/eb65ace045f425e323e979859206277b8312d86f))
- postgrator implementation has been moved to dalmart-db ([a5bb972](https://github.com/zthun/dalmart/commit/a5bb972460b34d1733e8949208187a5e4d69ada9))
- relational databases now expose their drivers ([b8fd842](https://github.com/zthun/dalmart/commit/b8fd8423293ba72e1a0aaa0fe2f38d52dee32181))

### BREAKING CHANGES

- document collection joins are no longer supported. Use a relational database for related data.
- parameters now must be an array. This is to support sqlite and postgres and future database drivers.

# [1.8.0](https://github.com/zthun/dalmart/compare/v1.7.10...v1.8.0) (2026-12-28)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.7.10](https://github.com/zthun/dalmart/compare/v1.7.9...v1.7.10) (2026-12-28)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.7.9](https://github.com/zthun/dalmart/compare/v1.7.8...v1.7.9) (2026-12-27)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.7.8](https://github.com/zthun/dalmart/compare/v1.7.7...v1.7.8) (2026-12-27)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.7.7](https://github.com/zthun/dalmart/compare/v1.7.6...v1.7.7) (2026-12-25)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.7.6](https://github.com/zthun/dalmart/compare/v1.7.5...v1.7.6) (2026-12-23)

### Bug Fixes

- you are no longer required to know the adapter underlying details ([f0af6ab](https://github.com/zthun/dalmart/commit/f0af6ab1b897fd408ece63cfd304634dbc75b29e))

## [1.7.5](https://github.com/zthun/dalmart/compare/v1.7.4...v1.7.5) (2026-12-23)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.7.4](https://github.com/zthun/dalmart/compare/v1.7.3...v1.7.4) (2026-12-22)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.7.3](https://github.com/zthun/dalmart/compare/v1.7.1...v1.7.3) (2026-12-22)

### Bug Fixes

- change transaction to run ([4f2d349](https://github.com/zthun/dalmart/commit/4f2d3491046bedb526ea1484f72b7ac79dd1d550))

## [1.7.2](https://github.com/zthun/dalmart/compare/v1.7.1...v1.7.2) (2026-12-21)

### Bug Fixes

- change transaction to run ([4f2d349](https://github.com/zthun/dalmart/commit/4f2d3491046bedb526ea1484f72b7ac79dd1d550))

# [1.7.0](https://github.com/zthun/dalmart/compare/v1.6.16...v1.7.0) (2026-12-19)

### Features

- database migration support ([437ca04](https://github.com/zthun/dalmart/commit/437ca049234f66018d4bc6c2ed18e76ea5438699))
- relational database parameter support ([276ebdd](https://github.com/zthun/dalmart/commit/276ebdd2e4202b86a3fb2f60bcbfb524ca638bb5))
- support for relational databases added ([8468e34](https://github.com/zthun/dalmart/commit/8468e3497ff81b7c045bf2191728a593f3c734eb))

## [1.6.16](https://github.com/zthun/dalmart/compare/v1.6.15...v1.6.16) (2026-12-16)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.15](https://github.com/zthun/dalmart/compare/v1.6.14...v1.6.15) (2026-11-29)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.14](https://github.com/zthun/dalmart/compare/v1.6.13...v1.6.14) (2026-10-14)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.13](https://github.com/zthun/dalmart/compare/v1.6.12...v1.6.13) (2026-10-01)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.12](https://github.com/zthun/dalmart/compare/v1.6.11...v1.6.12) (2026-08-25)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.11](https://github.com/zthun/dalmart/compare/v1.6.10...v1.6.11) (2026-08-10)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.10](https://github.com/zthun/dalmart/compare/v1.6.9...v1.6.10) (2026-05-26)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.8](https://github.com/zthun/dalmart/compare/v1.6.7...v1.6.8) (2026-04-26)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.7](https://github.com/zthun/dalmart/compare/v1.6.6...v1.6.7) (2026-04-01)

**Note:** Version bump only for package @zthun/dalmart-db

## <small>1.6.6 (2026-01-31)</small>

- build: update outdated packages ([bca8eae](https://github.com/zthun/dalmart/commit/bca8eae))

## [1.6.5](https://github.com/zthun/dalmart/compare/v1.6.4...v1.6.5) (2026-01-04)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.4](https://github.com/zthun/dalmart/compare/v1.6.3...v1.6.4) (2026-01-03)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.3](https://github.com/zthun/dalmart/compare/v1.6.2...v1.6.3) (2025-12-14)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.2](https://github.com/zthun/dalmart/compare/v1.6.1...v1.6.2) (2025-10-29)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.1](https://github.com/zthun/dalmart/compare/v1.6.0...v1.6.1) (2025-10-23)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.6.0](https://github.com/zthun/dalmart/compare/v1.5.6...v1.6.0) (2025-10-19)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.5.6](https://github.com/zthun/dalmart/compare/v1.5.5...v1.5.6) (2025-10-04)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.5.5](https://github.com/zthun/dalmart/compare/v1.5.4...v1.5.5) (2025-09-09)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.5.4](https://github.com/zthun/dalmart/compare/v1.5.3...v1.5.4) (2025-09-06)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.5.3](https://github.com/zthun/dalmart/compare/v1.5.2...v1.5.3) (2025-07-18)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.5.2](https://github.com/zthun/dalmart/compare/v1.5.1...v1.5.2) (2025-06-22)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.5.1](https://github.com/zthun/dalmart/compare/v1.5.0...v1.5.1) (2025-06-20)

**Note:** Version bump only for package @zthun/dalmart-db

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.5.0](https://github.com/zthun/dalmart/compare/v1.4.6...v1.5.0) (2025-05-25)

**Note:** Version bump only for package @zthun/dalmart-db

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.6](https://github.com/zthun/dalmart/compare/v1.4.5...v1.4.6) (2025-01-03)

**Note:** Version bump only for package @zthun/dalmart-db

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.5](https://github.com/zthun/dalmart/compare/v1.4.4...v1.4.5) (2024-12-29)

**Note:** Version bump only for package @zthun/dalmart-db

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.4](https://github.com/zthun/dalmart/compare/v1.4.3...v1.4.4) (2024-11-06)

**Note:** Version bump only for package @zthun/dalmart-db

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.3](https://github.com/zthun/dalmart/compare/v1.4.2...v1.4.3) (2024-11-06)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.4.2](https://github.com/zthun/dalmart/compare/v1.4.1...v1.4.2) (2024-07-15)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.4.1](https://github.com/zthun/dalmart/compare/v1.4.0...v1.4.1) (2024-02-11)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.3.0](https://github.com/zthun/dalmart/compare/v1.2.0...v1.3.0) (2024-01-09)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.2.0](https://github.com/zthun/dalmart/compare/v1.1.1...v1.2.0) (2023-12-06)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.1.1](https://github.com/zthun/dalmart/compare/v1.1.0...v1.1.1) (2023-08-20)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.1.0](https://github.com/zthun/dalmart/compare/v1.0.3...v1.1.0) (2023-08-20)

### Features

- document databases now support left outer joins
  ([68341d5](https://github.com/zthun/dalmart/commit/68341d57c709ad7b341d6ad5157785775915a6f9))

## [1.0.3](https://github.com/zthun/dalmart/compare/v1.0.2...v1.0.3) (2023-08-17)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.0.2](https://github.com/zthun/dalmart/compare/v1.0.1...v1.0.2) (2023-08-16)

**Note:** Version bump only for package @zthun/dalmart-db

## [1.0.1](https://github.com/zthun/dalmart/compare/v0.1.2...v1.0.1) (2023-08-15)

### Bug Fixes

- helpful fn should no longer bundle uuid
  ([0b43f83](https://github.com/zthun/dalmart/commit/0b43f831c5cd423ecc6147f5030f15636906ab13))

## 0.1.0 (2023-08-12)

### Features

- database name is now optional
  ([3409496](https://github.com/zthun/dalmart/commit/3409496491468fb08715535514240c61f8ee44bc))
- memory database is a key value database
  ([8995545](https://github.com/zthun/dalmart/commit/899554526cf71543d6ddd1acdd126dfd508e6041))
- support for mongodb
  ([ffd3759](https://github.com/zthun/dalmart/commit/ffd37592ab88d2b44c373cee2c3ba52af8a82164))
