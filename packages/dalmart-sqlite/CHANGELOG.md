# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [2.2.0](https://github.com/zthun/dalmart/compare/v2.1.1...v2.2.0) (2027-01-01)

**Note:** Version bump only for package @zthun/dalmart-sqlite

## [2.1.1](https://github.com/zthun/dalmart/compare/v2.1.0...v2.1.1) (2026-12-31)

**Note:** Version bump only for package @zthun/dalmart-sqlite

# [2.1.0](https://github.com/zthun/dalmart/compare/v2.0.0...v2.1.0) (2026-12-31)

### Features

- relational databases can now construct their own dialect builders ([c05d729](https://github.com/zthun/dalmart/commit/c05d7295717096bbdeeab977e349162532b503e9))

# [2.0.0](https://github.com/zthun/dalmart/compare/v1.8.0...v2.0.0) (2026-12-28)

### Code Refactoring

- class, ZDatabaseSqliteMigrate has been removed ([fa31f6d](https://github.com/zthun/dalmart/commit/fa31f6dec5cca77c48c39248e818ab122dd55e2a))

### Features

- database relational now exposes close ([219d29c](https://github.com/zthun/dalmart/commit/219d29cd2dfa544e737a9acfa4a245e2ff062bb8))
- database-relational now acts as a factory for its migration ([c1a7962](https://github.com/zthun/dalmart/commit/c1a7962eafc267e1ccb990e11e5b5d5d2cd98b6c))
- postgrator implementation has been moved to dalmart-db ([a5bb972](https://github.com/zthun/dalmart/commit/a5bb972460b34d1733e8949208187a5e4d69ada9))
- relational databases now expose their drivers ([b8fd842](https://github.com/zthun/dalmart/commit/b8fd8423293ba72e1a0aaa0fe2f38d52dee32181))

### BREAKING CHANGES

- ZDatabaseSqliteMigrate has been removed. Use ZDatabaseSqlite.migrator instead

# [1.8.0](https://github.com/zthun/dalmart/compare/v1.7.10...v1.8.0) (2026-12-28)

### Features

- dalmart-sqlite now uses better-sqlite3 ([f4f88cf](https://github.com/zthun/dalmart/commit/f4f88cf43859cc9b5a6a778285df415dbf1feee0))

## [1.7.10](https://github.com/zthun/dalmart/compare/v1.7.9...v1.7.10) (2026-12-28)

**Note:** Version bump only for package @zthun/dalmart-sqlite

## [1.7.9](https://github.com/zthun/dalmart/compare/v1.7.8...v1.7.9) (2026-12-27)

**Note:** Version bump only for package @zthun/dalmart-sqlite

## [1.7.8](https://github.com/zthun/dalmart/compare/v1.7.7...v1.7.8) (2026-12-27)

**Note:** Version bump only for package @zthun/dalmart-sqlite

## [1.7.7](https://github.com/zthun/dalmart/compare/v1.7.6...v1.7.7) (2026-12-25)

**Note:** Version bump only for package @zthun/dalmart-sqlite

## [1.7.6](https://github.com/zthun/dalmart/compare/v1.7.5...v1.7.6) (2026-12-23)

### Bug Fixes

- you are no longer required to know the adapter underlying details ([f0af6ab](https://github.com/zthun/dalmart/commit/f0af6ab1b897fd408ece63cfd304634dbc75b29e))

## [1.7.5](https://github.com/zthun/dalmart/compare/v1.7.4...v1.7.5) (2026-12-23)

**Note:** Version bump only for package @zthun/dalmart-sqlite

## [1.7.4](https://github.com/zthun/dalmart/compare/v1.7.3...v1.7.4) (2026-12-22)

**Note:** Version bump only for package @zthun/dalmart-sqlite

## [1.7.3](https://github.com/zthun/dalmart/compare/v1.7.1...v1.7.3) (2026-12-22)

### Bug Fixes

- change transaction to run ([4f2d349](https://github.com/zthun/dalmart/commit/4f2d3491046bedb526ea1484f72b7ac79dd1d550))

## [1.7.2](https://github.com/zthun/dalmart/compare/v1.7.1...v1.7.2) (2026-12-21)

### Bug Fixes

- change transaction to run ([4f2d349](https://github.com/zthun/dalmart/commit/4f2d3491046bedb526ea1484f72b7ac79dd1d550))

## [1.7.1](https://github.com/zthun/dalmart/compare/v1.7.0...v1.7.1) (2026-12-20)

**Note:** Version bump only for package @zthun/dalmart-sqlite

# [1.7.0](https://github.com/zthun/dalmart/compare/v1.6.16...v1.7.0) (2026-12-19)

### Features

- relational database parameter support ([276ebdd](https://github.com/zthun/dalmart/commit/276ebdd2e4202b86a3fb2f60bcbfb524ca638bb5))
- sqlite migrations ([00290e6](https://github.com/zthun/dalmart/commit/00290e697ce700898d7ed7138da165e933d2f7c9))
- sqlite support ([ae7f3a3](https://github.com/zthun/dalmart/commit/ae7f3a3718eb3acf9eaf636452bcb792aa1a5fde))
