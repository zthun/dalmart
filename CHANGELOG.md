# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [2.2.0](https://github.com/zthun/dalmart/compare/v2.1.1...v2.2.0) (2027-01-01)

### Features

- count aggregation is now supported ([a0abfd6](https://github.com/zthun/dalmart/commit/a0abfd6e31558eb6b4e2a1b6e4d2ac933f718d8a))

## [2.1.1](https://github.com/zthun/dalmart/compare/v2.1.0...v2.1.1) (2026-12-31)

**Note:** Version bump only for package @zthun/dalmart

# [2.1.0](https://github.com/zthun/dalmart/compare/v2.0.0...v2.1.0) (2026-12-31)

### Features

- order by uses an IZSort array ([2e478ea](https://github.com/zthun/dalmart/commit/2e478ea2139ddecd02d60e2924b55bafb3cb4a23))
- pagination is supported from the compiler ([eb40cac](https://github.com/zthun/dalmart/commit/eb40cacb6fd8932f24f56b9538d7888d0d80e2e8))
- relational databases can now construct their own dialect builders ([c05d729](https://github.com/zthun/dalmart/commit/c05d7295717096bbdeeab977e349162532b503e9))
- sql source describes an aliased target ([4275f17](https://github.com/zthun/dalmart/commit/4275f172b2f6a926250dec48fda59da7b0b641d7))

# [2.0.0](https://github.com/zthun/dalmart/compare/v1.8.0...v2.0.0) (2026-12-28)

### Build System

- remove join support ([fff3acb](https://github.com/zthun/dalmart/commit/fff3acb2d02b6957f6bf94859b5290dd1618ea5f))

### Code Refactoring

- class, ZDatabaseSqliteMigrate has been removed ([fa31f6d](https://github.com/zthun/dalmart/commit/fa31f6dec5cca77c48c39248e818ab122dd55e2a))
- remove object parameters ([f772ea8](https://github.com/zthun/dalmart/commit/f772ea84505756f9a2388503ec5f2d5be16bae2d))

### Features

- dalmart-postgres adds postgres support ([cd7699f](https://github.com/zthun/dalmart/commit/cd7699f0cafe8e04f24feb4baf226d122b196df0))
- database relational now exposes close ([219d29c](https://github.com/zthun/dalmart/commit/219d29cd2dfa544e737a9acfa4a245e2ff062bb8))
- database-relational now acts as a factory for its migration ([c1a7962](https://github.com/zthun/dalmart/commit/c1a7962eafc267e1ccb990e11e5b5d5d2cd98b6c))
- document collection joins are no longer supported ([eb65ace](https://github.com/zthun/dalmart/commit/eb65ace045f425e323e979859206277b8312d86f))
- migration tests ([71ea116](https://github.com/zthun/dalmart/commit/71ea116f405b37c4382fb352596af7db74c42340))
- postgrator implementation has been moved to dalmart-db ([a5bb972](https://github.com/zthun/dalmart/commit/a5bb972460b34d1733e8949208187a5e4d69ada9))
- relational databases now expose their drivers ([b8fd842](https://github.com/zthun/dalmart/commit/b8fd8423293ba72e1a0aaa0fe2f38d52dee32181))

### BREAKING CHANGES

- database mongo no longer supports joins
- document collection joins are no longer supported. Use a relational database for related data.
- parameters now must be an array. This is to support sqlite and postgres and future database drivers.
- ZDatabaseSqliteMigrate has been removed. Use ZDatabaseSqlite.migrator instead

# [1.8.0](https://github.com/zthun/dalmart/compare/v1.7.10...v1.8.0) (2026-12-28)

### Features

- dalmart-sqlite now uses better-sqlite3 ([f4f88cf](https://github.com/zthun/dalmart/commit/f4f88cf43859cc9b5a6a778285df415dbf1feee0))

## [1.7.10](https://github.com/zthun/dalmart/compare/v1.7.9...v1.7.10) (2026-12-28)

**Note:** Version bump only for package @zthun/dalmart

## [1.7.9](https://github.com/zthun/dalmart/compare/v1.7.8...v1.7.9) (2026-12-27)

**Note:** Version bump only for package @zthun/dalmart

## [1.7.8](https://github.com/zthun/dalmart/compare/v1.7.7...v1.7.8) (2026-12-27)

**Note:** Version bump only for package @zthun/dalmart

## [1.7.7](https://github.com/zthun/dalmart/compare/v1.7.6...v1.7.7) (2026-12-25)

**Note:** Version bump only for package @zthun/dalmart

## [1.7.6](https://github.com/zthun/dalmart/compare/v1.7.5...v1.7.6) (2026-12-23)

### Bug Fixes

- you are no longer required to know the adapter underlying details ([f0af6ab](https://github.com/zthun/dalmart/commit/f0af6ab1b897fd408ece63cfd304634dbc75b29e))

## [1.7.5](https://github.com/zthun/dalmart/compare/v1.7.4...v1.7.5) (2026-12-23)

**Note:** Version bump only for package @zthun/dalmart

## [1.7.4](https://github.com/zthun/dalmart/compare/v1.7.3...v1.7.4) (2026-12-22)

**Note:** Version bump only for package @zthun/dalmart

## [1.7.3](https://github.com/zthun/dalmart/compare/v1.7.1...v1.7.3) (2026-12-22)

### Bug Fixes

- change transaction to run ([4f2d349](https://github.com/zthun/dalmart/commit/4f2d3491046bedb526ea1484f72b7ac79dd1d550))

## [1.7.2](https://github.com/zthun/dalmart/compare/v1.7.1...v1.7.2) (2026-12-21)

### Bug Fixes

- change transaction to run ([4f2d349](https://github.com/zthun/dalmart/commit/4f2d3491046bedb526ea1484f72b7ac79dd1d550))

## [1.7.1](https://github.com/zthun/dalmart/compare/v1.7.0...v1.7.1) (2026-12-20)

**Note:** Version bump only for package @zthun/dalmart

# [1.7.0](https://github.com/zthun/dalmart/compare/v1.6.16...v1.7.0) (2026-12-19)

### Features

- database migration support ([437ca04](https://github.com/zthun/dalmart/commit/437ca049234f66018d4bc6c2ed18e76ea5438699))
- postgrator support for database migrations ([df87b3b](https://github.com/zthun/dalmart/commit/df87b3b54b49908b0aef4bc72d397efa75e6abd3))
- relational database parameter support ([276ebdd](https://github.com/zthun/dalmart/commit/276ebdd2e4202b86a3fb2f60bcbfb524ca638bb5))
- sqlite migrations ([00290e6](https://github.com/zthun/dalmart/commit/00290e697ce700898d7ed7138da165e933d2f7c9))
- sqlite support ([ae7f3a3](https://github.com/zthun/dalmart/commit/ae7f3a3718eb3acf9eaf636452bcb792aa1a5fde))
- support for relational databases added ([8468e34](https://github.com/zthun/dalmart/commit/8468e3497ff81b7c045bf2191728a593f3c734eb))

## [1.6.16](https://github.com/zthun/dalmart/compare/v1.6.15...v1.6.16) (2026-12-16)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.15](https://github.com/zthun/dalmart/compare/v1.6.14...v1.6.15) (2026-11-29)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.14](https://github.com/zthun/dalmart/compare/v1.6.13...v1.6.14) (2026-10-14)

### Build System

- remove dalmart-web ([d3841cb](https://github.com/zthun/dalmart/commit/d3841cb521c99b77cccb1ad692a7eaff2c9fe1ba))

### BREAKING CHANGES

- dalmart-web is no longer deployed. Use the readme's instead

## [1.6.13](https://github.com/zthun/dalmart/compare/v1.6.12...v1.6.13) (2026-10-01)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.12](https://github.com/zthun/dalmart/compare/v1.6.11...v1.6.12) (2026-08-25)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.11](https://github.com/zthun/dalmart/compare/v1.6.10...v1.6.11) (2026-08-10)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.10](https://github.com/zthun/dalmart/compare/v1.6.9...v1.6.10) (2026-05-26)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.9](https://github.com/zthun/dalmart/compare/v1.6.8...v1.6.9) (2026-04-26)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.8](https://github.com/zthun/dalmart/compare/v1.6.7...v1.6.8) (2026-04-26)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.7](https://github.com/zthun/dalmart/compare/v1.6.6...v1.6.7) (2026-04-01)

**Note:** Version bump only for package @zthun/dalmart

## <small>1.6.6 (2026-01-31)</small>

- build: update outdated packages ([bca8eae](https://github.com/zthun/dalmart/commit/bca8eae))
- chore: update yarn lockfile [skip ci] ([a025e54](https://github.com/zthun/dalmart/commit/a025e54))

## [1.6.5](https://github.com/zthun/dalmart/compare/v1.6.4...v1.6.5) (2026-01-04)

### Reverts

- mongodb memory server version back to 10.x ([ef2941f](https://github.com/zthun/dalmart/commit/ef2941f7635c7050634a40fc74a1e6f6c7c1fd39))

## [1.6.4](https://github.com/zthun/dalmart/compare/v1.6.3...v1.6.4) (2026-01-03)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.3](https://github.com/zthun/dalmart/compare/v1.6.2...v1.6.3) (2025-12-14)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.2](https://github.com/zthun/dalmart/compare/v1.6.1...v1.6.2) (2025-10-29)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.1](https://github.com/zthun/dalmart/compare/v1.6.0...v1.6.1) (2025-10-23)

**Note:** Version bump only for package @zthun/dalmart

## [1.6.0](https://github.com/zthun/dalmart/compare/v1.5.6...v1.6.0) (2025-10-19)

### Features

- mongo db now supports starts with and ends with filters ([132aed5](https://github.com/zthun/dalmart/commit/132aed5cb08a95cd745b1bbe980d2cb6ea10036f))

## [1.5.6](https://github.com/zthun/dalmart/compare/v1.5.5...v1.5.6) (2025-10-04)

**Note:** Version bump only for package @zthun/dalmart

## [1.5.5](https://github.com/zthun/dalmart/compare/v1.5.4...v1.5.5) (2025-09-09)

**Note:** Version bump only for package @zthun/dalmart

## [1.5.4](https://github.com/zthun/dalmart/compare/v1.5.3...v1.5.4) (2025-09-06)

**Note:** Version bump only for package @zthun/dalmart

## [1.5.3](https://github.com/zthun/dalmart/compare/v1.5.2...v1.5.3) (2025-07-18)

**Note:** Version bump only for package @zthun/dalmart

## [1.5.2](https://github.com/zthun/dalmart/compare/v1.5.1...v1.5.2) (2025-06-22)

**Note:** Version bump only for package @zthun/dalmart

## [1.5.1](https://github.com/zthun/dalmart/compare/v1.5.0...v1.5.1) (2025-06-20)

### ⚠ BREAKING CHANGES

- module resolution is now node next

### Code Refactoring

- module resolution is now node next ([2d1bd27](https://github.com/zthun/dalmart/commit/2d1bd274d930ca9fb28085ee4d46a6787e74e579))

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.5.0](https://github.com/zthun/dalmart/compare/v1.4.6...v1.5.0) (2025-05-25)

### Features

- update redis to 5.x
  ([1d63c52](https://github.com/zthun/dalmart/commit/1d63c5217e312f5715cf96b07704d52f268fc188))

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.6](https://github.com/zthun/dalmart/compare/v1.4.5...v1.4.6) (2025-01-03)

**Note:** Version bump only for package @zthun/dalmart

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.5](https://github.com/zthun/dalmart/compare/v1.4.4...v1.4.5) (2024-12-29)

**Note:** Version bump only for package @zthun/dalmart

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.4](https://github.com/zthun/dalmart/compare/v1.4.3...v1.4.4) (2024-11-06)

**Note:** Version bump only for package @zthun/dalmart

# Change Log

All notable changes to this project will be documented in this file. See
[Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.4.3](https://github.com/zthun/dalmart/compare/v1.4.2...v1.4.3) (2024-11-06)

**Note:** Version bump only for package @zthun/dalmart

## [1.4.2](https://github.com/zthun/dalmart/compare/v1.4.1...v1.4.2) (2024-07-15)

**Note:** Version bump only for package @zthun/dalmart

## [1.4.1](https://github.com/zthun/dalmart/compare/v1.4.0...v1.4.1) (2024-02-11)

**Note:** Version bump only for package @zthun/dalmart

## [1.4.0](https://github.com/zthun/dalmart/compare/v1.3.0...v1.4.0) (2024-01-16)

### Features

- fs folders now support json files in sub directories
  ([02a3550](https://github.com/zthun/dalmart/commit/02a3550dcdcfebc0d011ecdafcd1d3da79594b12))

## [1.3.0](https://github.com/zthun/dalmart/compare/v1.2.0...v1.3.0) (2024-01-09)

### Features

- dalmart-fs supports apis for databases using the file system
  ([0c99cf2](https://github.com/zthun/dalmart/commit/0c99cf264ab90bbe63ab7128db67480c75c62d8d))
- database json folder allows a document database api around a set of folder
  collections
  ([d84ff9a](https://github.com/zthun/dalmart/commit/d84ff9a73aad5c46c2e092330ceca47420031de0))
- json file is a memory database held in a single json file
  ([d883f47](https://github.com/zthun/dalmart/commit/d883f4772fac8fb6e32558cb05d82122cf949efa))
- note that outer joins with file system documents is currently not supported
  ([6157923](https://github.com/zthun/dalmart/commit/6157923f74f0c4ca6c6a410c51eb3ac59691805c))

### Bug Fixes

- redis upgrade to 4.6.12
  ([2093bd8](https://github.com/zthun/dalmart/commit/2093bd82032f29886a47d963ceaa743435c95439))
- upgrade mongo-memory-db to 9.1.4
  ([cef7fc5](https://github.com/zthun/dalmart/commit/cef7fc50d1a6f0c92086343689f0418938fd4a49))

## [1.2.0](https://github.com/zthun/dalmart/compare/v1.1.1...v1.2.0) (2023-12-06)

### Features

- dalmart web showcases the documentation for dalmart
  ([93d30fb](https://github.com/zthun/dalmart/commit/93d30fb9998774a3d51ba316d366b7f7e47aff27))
- redis to 4.6.11
  ([9a04463](https://github.com/zthun/dalmart/commit/9a044630d0c6855b28457ef44e733223bf53e2ba))
- upgrade mongo driver to 6.x
  ([954d28d](https://github.com/zthun/dalmart/commit/954d28d62989f5e428eb68ebd5058799835a7743))

## [1.1.1](https://github.com/zthun/dalmart/compare/v1.1.0...v1.1.1) (2023-08-20)

### Bug Fixes

- count returns 0 if the collection does not exist
  ([596557c](https://github.com/zthun/dalmart/commit/596557ce85c55b4091f0fd1cd3fff1325241ad02))

## [1.1.0](https://github.com/zthun/dalmart/compare/v1.0.3...v1.1.0) (2023-08-20)

### Features

- document databases now support left outer joins
  ([68341d5](https://github.com/zthun/dalmart/commit/68341d57c709ad7b341d6ad5157785775915a6f9))
- you can now left outer join documents
  ([4fda6cd](https://github.com/zthun/dalmart/commit/4fda6cd14e979df8c3b902a2a0636ed99c33632c))

## [1.0.3](https://github.com/zthun/dalmart/compare/v1.0.2...v1.0.3) (2023-08-17)

**Note:** Version bump only for package @zthun/dalmart

## [1.0.2](https://github.com/zthun/dalmart/compare/v1.0.1...v1.0.2) (2023-08-16)

### Bug Fixes

- create returns empty for an empty list
  ([918bee0](https://github.com/zthun/dalmart/commit/918bee052c4314c62ba8a657f6136e16a54158de))

## [1.0.1](https://github.com/zthun/dalmart/compare/v0.1.2...v1.0.1) (2023-08-15)

### Bug Fixes

- helpful fn should no longer bundle uuid
  ([0b43f83](https://github.com/zthun/dalmart/commit/0b43f831c5cd423ecc6147f5030f15636906ab13))

## [0.1.2](https://github.com/zthun/dalmart/compare/v0.1.1...v0.1.2) (2023-08-12)

**Note:** Version bump only for package @zthun/dalmart

## [0.1.1](https://github.com/zthun/dalmart/compare/v0.1.0...v0.1.1) (2023-08-12)

### Bug Fixes

- optional options when creating a in memory document database
  ([1518b6e](https://github.com/zthun/dalmart/commit/1518b6e90a6de6519316e1dda1ec0fa255f220e0))

## 0.1.0 (2023-08-12)

### Features

- database name is now optional
  ([3409496](https://github.com/zthun/dalmart/commit/3409496491468fb08715535514240c61f8ee44bc))
- forage database for support with index db and web sql
  ([1ab5657](https://github.com/zthun/dalmart/commit/1ab56578565523eab81fc16ba1f018b71df96ef4))
- local storage and session storage implementations
  ([31831d4](https://github.com/zthun/dalmart/commit/31831d49697db677bbb63eaa65e530cca825a328))
- memory database for testing
  ([b2aff17](https://github.com/zthun/dalmart/commit/b2aff17b2f7247815886abd246b1a8d789c9b1e9))
- memory database is a key value database
  ([8995545](https://github.com/zthun/dalmart/commit/899554526cf71543d6ddd1acdd126dfd508e6041))
- redis connection
  ([430ca32](https://github.com/zthun/dalmart/commit/430ca324480863f7f5f5b752feb1b294206300be))
- support for mongodb
  ([ffd3759](https://github.com/zthun/dalmart/commit/ffd37592ab88d2b44c373cee2c3ba52af8a82164))
