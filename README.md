# NovaTrade Sales & Inventory Analytics

[![Power BI CI](https://github.com/tabrez-source/NovaTrade-Sales-Inventory-Analytics/actions/workflows/powerbi-ci.yml/badge.svg?branch=main)](https://github.com/tabrez-source/NovaTrade-Sales-Inventory-Analytics/actions/workflows/powerbi-ci.yml)
[![Power BI](https://img.shields.io/badge/Power%20BI-PBIP-F2C811?logo=powerbi&logoColor=111)](powerbi/NovaTrade.pbip)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-Staging%20%7C%20OLTP%20%7C%20DW-CC2927?logo=microsoftsqlserver&logoColor=white)](sql/README.md)
[![Data](https://img.shields.io/badge/Data-Synthetic-0B6F6A)](docs/01-project-overview/README.md#data-disclosure)

**Explore:** [Live case study](https://novatrade.shamshtabrez.com) · [Personal portfolio](https://shamshtabrez.com) · [v1.0.0 release](https://github.com/tabrez-source/NovaTrade-Sales-Inventory-Analytics/releases/tag/v1.0.0)

NovaTrade is an end-to-end business intelligence portfolio project for a synthetic Indian product-distribution company. It turns six years of generated sales and inventory-movement data into a governed SQL Server warehouse, a star-shaped Power BI semantic model, and five decision-focused report pages.

> **Data disclosure:** All companies, people, identities, transactions, and figures are synthetic and illustrative. NovaTrade is independent and is not affiliated with a real company.

![NovaTrade Executive Overview](assets/screenshots/01-executive-overview.png)

## At a glance

| Area | Implemented scope |
|---|---|
| Business domain | Product distribution, sales performance, inventory movement, territory execution |
| Time coverage | 2020–2025 |
| Operating footprint | 4 branches, 7 godowns, 4 Sales Heads, 200 distributors, 125 approved products |
| Data platform | Python generation → SQL staging → normalized OLTP → dimensional warehouse |
| Power BI model | 2 fact tables, 8 business dimensions, 1 security table, 81 measures, 11 active relationships |
| Report experience | 5 public analytical pages, 4 hidden governance/security pages, 1 hidden UI template |
| Security | Dynamic branch-level RLS with global, regional, inactive, and unknown-user behavior |
| Quality | 12 automated repository and Power BI validators, plus CI |

## Decisions the solution supports

- Track revenue, units, orders, distributor reach, and year-over-year momentum.
- Identify the regions, Sales Heads, distributors, categories, and products driving performance.
- Compare assigned-region and cross-region revenue without treating legitimate reach as reassignment.
- Locate products and godowns where outbound movement exceeds inward movement.
- Prioritize growing products under replenishment pressure and declining-revenue exposure.
- Reconcile model logic and verify branch access before the report is shared.

## Architecture

```mermaid
flowchart LR
    A["Synthetic source files"] --> B["SQL staging"]
    B --> C["Normalized OLTP"]
    C --> D["Dimensional warehouse"]
    D --> E["Power BI semantic model"]
    E --> F["Decision reports"]
    G["Dynamic RLS mapping"] --> E
    H["Automated validation"] --> E
```

See the [solution architecture](docs/03-solution-architecture/README.md), [star schema](docs/04-data-model/README.md), [RLS design](docs/07-security-and-rls/README.md), and [CI/CD workflow](docs/09-deployment-and-cicd/README.md).

## Report pages

| Page | Primary decision |
|---|---|
| Executive Overview | What changed, and where should leadership investigate first? |
| Sales Performance | Which territories, Sales Heads, and distributors drive momentum? |
| Product Performance | Which categories and products drive value, volume, growth, and concentration? |
| Inventory Operations | Where do receipts and outbound movement indicate replenishment pressure? |
| Management Insights | Which measurable exceptions require ownership and follow-up? |

The report also contains hidden validation, model, business-rule, RLS, and UI-support pages. Detailed page guidance is in the [report guide](docs/05-report-guide/README.md).

See the complete [approved screenshot gallery](assets/screenshots/README.md), including the data-model and Mumbai RLS validation evidence.

## Repository map

```text
NovaTrade-Sales-Inventory-Analytics/
├── .github/          # CI, issue templates, PR template, ownership
├── assets/           # Diagram sources and approved screenshots
├── data/sample/      # Small illustrative inputs only
├── docs/             # Numbered portfolio documentation and archived build evidence
├── powerbi/          # Validated PBIP report and TMDL semantic model
├── scripts/          # Data generation, PBIP builders, QA, and local setup
├── sql/              # Staging, OLTP, dimensional warehouse, ETL, and validation SQL
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
└── README.md
```

## Quick start

### Review the report source

1. Clone the repository.
2. Open `powerbi/NovaTrade.pbip` in Power BI Desktop.
3. Update the SQL Server connection under **Data source settings** if your instance is not the development instance recorded in the PBIP.
4. Use **Ctrl + click** for page-navigation buttons in Desktop edit mode.

### Rebuild the data platform

1. Install Python 3.11+ and the dependency in `requirements.txt`.
2. Place a compatible product seed at `data/seed/product_master_seed.csv`; use the [sample contract](data/sample/README.md) as a guide.
3. Run the six scripts in `scripts/data/` in numeric order.
4. Enable SQLCMD mode, set `DataRoot` in `sql/01-staging/04_bulk_insert_data.sql`, and run the SQL folders in numeric order.
5. Refresh the Power BI model after updating its SQL Server connection.

Full instructions and honest reproduction limits are documented in [operations and troubleshooting](docs/10-operations-and-troubleshooting/README.md).

### Run validation

```bash
node scripts/qa/run-all-validations.mjs .
```

The validation summary and evidence boundaries are documented in [validation and accessibility](docs/08-validation-and-accessibility/README.md).

## Security validation statement

Dynamic branch-level RLS was manually validated in Power BI Desktop with authorized regional, executive, and unknown personas. Automated fixtures additionally validate inactive-user fail-closed behavior. In Power BI Service, **Test as role → Other user** confirmed that the synthetic Mumbai Sales Head identity is restricted to the West branch. Separate tenant accounts were not provisioned, so multi-account identity assignment is not claimed.

## Release

[`v1.0.0`](https://github.com/tabrez-source/NovaTrade-Sales-Inventory-Analytics/releases/tag/v1.0.0) is the first portfolio release. It packages the validated PBIP source, reproducible data and SQL scripts, dynamic RLS fixtures, automated QA, documentation, and seven approved final-state screenshots. Current `main` also includes the final static-export readability gate, validated by all 12 automated checks. See the [release notes](docs/11-portfolio-case-study/release-notes-v1.0.0.md).

## Documentation

Start with the [documentation index](docs/README.md) or the [portfolio case study](docs/11-portfolio-case-study/README.md).

## License

Code and documentation are available under the [MIT License](LICENSE).
