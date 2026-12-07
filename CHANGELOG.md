# Changelog

All notable changes to NovaTrade are documented here. The project follows
[Semantic Versioning](https://semver.org/) once a version is released.

## [Unreleased]

### Fixed

- Return an explicit success exit code after all audit smoke-test assertions and cleanup, so GitHub Actions does not inherit the final expected failure case's exit code.

### Added

- A CMD entry point for local read-only SQL catalog collection, with unique evidence folders, exit and completion checks, and Git/source fingerprints.
- Windows smoke tests in the existing Power BI CI workflow using a fake SQLCMD; no database connection or deployment occurs in CI.
- Local audit operating guidance and an explicit boundary between collection success and recovery readiness.

### Changed

- Added a static-export readability layer for the five public report pages: compact trend labels, stacked-column totals, a complete status legend, dense Top 10 rankings, and a collision-safe Top 6 price-volume matrix.
- Reframed interactive tooltips as supplemental context and removed hover-dependent instructions from public page footers.
- Added a canonical export checklist requiring `2025 / All` slicer state before screenshots or PDF export.
- Added deterministic report transformation and regression validation for PDF/screenshot readability without changing the semantic model, DAX, relationships, or RLS.

## [1.0.0] - 2026-08-09

### Added

- Portfolio-ready repository structure and numbered documentation journey.
- System architecture, star-schema, RLS, and CI/CD diagram sources.
- Data dictionary, KPI/DAX catalogue, report guide, case study, and operating guide.
- Repository-package validator and cross-platform validation runner.
- GitHub contribution, security, issue, pull-request, and ownership guidance.
- Local private-workspace initialization script.
- Seven approved final-state report, model, and synthetic RLS screenshots.

### Changed

- Consolidated historical phase and repair notes under `docs/archive/`.
- Renamed data-generation and SQL stage folders for consistent navigation.
- Made the SQL staging data root configurable through SQLCMD.
- Rewrote the README to reflect the validated ten-page report and dynamic RLS.


[Unreleased]: https://github.com/tabrez-source/NovaTrade-Sales-Inventory-Analytics/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/tabrez-source/NovaTrade-Sales-Inventory-Analytics/releases/tag/v1.0.0
