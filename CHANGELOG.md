# Changelog

All notable changes to NovaTrade are documented here. The project follows
[Semantic Versioning](https://semver.org/) once a version is released.

## Unreleased

### Added

- Portfolio-ready repository structure and numbered documentation journey.
- System architecture, star-schema, RLS, and CI/CD diagram sources.
- Data dictionary, KPI/DAX catalogue, report guide, case study, and operating guide.
- Repository-package validator and cross-platform validation runner.
- GitHub contribution, security, issue, pull-request, and ownership guidance.
- Local private-workspace initialization script.

### Changed

- Consolidated historical phase and repair notes under `docs/archive/`.
- Renamed data-generation and SQL stage folders for consistent navigation.
- Made the SQL staging data root configurable through SQLCMD.
- Rewrote the README to reflect the validated ten-page report and dynamic RLS.

### Release gate

- Capture final report screenshots.
- Run CI on the final packaging commit.
- Review and merge the final pull request.
- Create and verify tag and GitHub Release `v1.0.0`.
