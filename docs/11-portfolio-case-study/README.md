# Portfolio case study

## Challenge

A distribution business needs to understand sales momentum, product concentration, territory execution, and replenishment pressure, but operational transactions are not structured for management analysis. The portfolio challenge was to build the full analytical path—not only a dashboard—while keeping synthetic evidence credible and reproducible.

## Approach

1. Defined sales and movement processes, grains, users, business questions, KPI contracts, and unsupported claims.
2. Generated six years of synthetic master and transactional data with deterministic business patterns.
3. Landed files in a source-shaped SQL staging layer and validated quality before transformation.
4. Built a normalized OLTP system and an analytical warehouse with conformed dimensions and two facts.
5. Created an Import-mode Power BI star schema with 81 measures and explicit time, product, territory, inventory, management, and validation logic.
6. Designed five accessible decision pages plus hidden model, rules, validation, and RLS pages.
7. Implemented dynamic branch-level RLS and validated global, regional, and unknown personas.
8. Source-controlled the PBIP/PBIR/TMDL and added automated report and repository checks.

## Outcome

- A complete repository that connects Python, SQL Server, dimensional modeling, Power BI, DAX, RLS, Git, CI, accessibility, and professional documentation.
- A decision experience that moves from executive outcome to driver analysis and measurable action queues.
- A validation framework covering relationship integrity, metric identities, page contracts, accessibility, security, and package hygiene.
- An honest portfolio narrative that separates Desktop validation, Service validation, and future productionization.

## Technical highlights

| Capability | Evidence |
|---|---|
| Data generation | Six pandas scripts with deterministic random seeds and documented patterns |
| SQL engineering | Staging, normalized OLTP, warehouse DDL/ETL, and validation queries |
| Data modeling | Two fact grains, conformed dimensions, role-playing godowns, single-direction filters |
| DAX | 81 measures across 12 folders, including time intelligence and validation identities |
| Report design | Five public decision pages using a consistent 1440 × 810 visual system |
| Security | Dynamic branch RLS, six synthetic grants, fail-closed unknown/inactive logic |
| Quality | 527 serialized visuals, page-specific validators, accessibility and package gates |
| Delivery | PBIP source control and GitHub Actions validation |

## Difficult problems solved

### Time intelligence and filter scope

Prior-year logic required a deliberate Date dimension, correct month sorting, strict Year selection, and blank behavior for the first year. The result avoids false zero growth and preserves comparable periods.

### Inventory interpretation

Early report ideas implied closing stock without an authoritative opening balance. The final design removed unsupported stock claims and reframed the evidence as Net Stock Flow and Replenishment Pressure.

### Cross-fact security

Branch access had to filter both sales and inventory movement. A direction-aware MovementBranchID connected movement rows to the shared branch dimension, allowing one RLS contract to propagate into both facts.

### Source-controlled report quality

PBIP source makes changes reviewable but also creates large serialized diffs. Deterministic builders, explicit validators, line-ending rules, and a saved golden checkpoint reduced release risk.

## Lessons learned

- Define grain and business language before creating visuals.
- Reconciliation and unsupported-claim removal add more credibility than extra charts.
- A negative flow metric is not automatically a stockout.
- Desktop RLS simulation and Service identity administration are different validation layers.
- Portfolio value comes from explainable decisions, architecture, and evidence—not visual count.
- A clean repository is part of the product because recruiters and analysts must be able to navigate it.

## Interview summary

Use the [60-second and technical interview pitch](interview-pitch.md). The [draft v1.0.0 release notes](release-notes-v1.0.0-draft.md) describe the exact candidate scope without implying that the release already exists.

## Future roadmap

- Final report screenshots and verified `v1.0.0` release.
- Parameterized environment deployment and refresh orchestration.
- Multi-account dynamic RLS testing in Power BI Service.
- Optional Fabric/Databricks implementation using the same business and metric contracts.
- Performance tuning, incremental refresh, monitoring, and deployment pipelines only when a live-source use case justifies them.
