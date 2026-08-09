# Solution architecture

## End-to-end flow

```mermaid
flowchart TD
    A["Synthetic product seed"] --> B["Python data generation"]
    B --> C["CSV and SQL-load TSV files"]
    C --> D["NovaTrade_Staging"]
    D --> E["NovaTrade_OLTP"]
    E --> F["NovaTrade_DW"]
    F --> G["Power BI import model"]
    G --> H["Decision reports"]
    I["Security mapping"] --> G
    J["QA and CI validators"] --> G
```

Diagram source: [`assets/diagrams/system-architecture.mmd`](../../assets/diagrams/system-architecture.mmd).

## Component responsibilities

| Layer | Technology | Responsibility | Key artifacts |
|---|---|---|---|
| Source generation | Python + pandas | Create deterministic synthetic master, price, sales, dispatch, and movement data | `scripts/data/` |
| File landing | CSV/TSV | Preserve generated source files and prepare SQL-friendly delimiters | Local-only `data/raw/` and `data/sql_load/` |
| Staging | SQL Server | Land source-shaped text fields, audit counts, detect duplicates/blanks | `sql/01-staging/` |
| OLTP | SQL Server | Normalize entities and transactions, enforce keys and business constraints | `sql/02-oltp/` |
| Warehouse | SQL Server | Publish conformed dimensions and line/movement facts for analytics | `sql/03-data-warehouse/` |
| Semantic model | Power BI TMDL | Import warehouse tables, relate dimensions, centralize DAX, apply RLS | `powerbi/NovaTrade.SemanticModel/` |
| Report | Power BI PBIR | Deliver accessible analytical and governance pages | `powerbi/NovaTrade.Report/` |
| Quality | Node.js + GitHub Actions | Validate serialized source, page contracts, security, accessibility, and package hygiene | `scripts/qa/`, `.github/workflows/` |

## Data handoffs

1. The generator reads a product seed and builds business master tables with a fixed random seed.
2. Sales generation creates six years of orders, order lines, dispatches, and seasonal behavior.
3. Inventory generation derives receipts and dispatch-linked outward movements.
4. CSV files are converted to UTF-8 TSV files to reduce delimiter problems in SQL Server `BULK INSERT`.
5. Staging retains source-shaped values as text so type and quality issues can be inspected before conversion.
6. OLTP loads normalized entities and transaction tables with typed fields and relationships.
7. Warehouse ETL resolves dimensions and writes two analytics facts at declared grains.
8. Power BI imports warehouse tables; no accidental bidirectional relationship is used.
9. The semantic model evaluates measures and dynamic branch access before report visuals are rendered.

## Key design decisions

### Separate operational and analytical models

The normalized OLTP layer protects entity integrity, while the warehouse removes operational joins from report consumption. This makes business measures easier to reason about and validate.

### Two facts, shared conformed dimensions

Sales and inventory movement remain separate processes. `DimDate`, `DimProduct`, and `DimBranch` provide controlled cross-process analysis without merging incompatible grains.

### Import mode

The current portfolio uses Power BI Import mode for predictable performance and offline demonstration. Refresh orchestration and incremental refresh are deferred because the project is not connected to a live production source.

### Source-controlled PBIP

PBIP/PBIR/TMDL makes the report diffable and enables automated structural validation. Binary PBIX/PBIT files and local Power BI caches remain excluded.

### Security at the semantic layer

RLS evaluates the signed-in UPN against a synthetic access table and filters `DimBranch`. Branch filters then propagate through existing one-to-many relationships into both fact tables.

## Trust boundaries

- Generated files are synthetic but still require validation before loading.
- Staging is not a trusted analytical layer; it is an inspection and conversion boundary.
- Warehouse reconciliation proves internal consistency, not external business truth.
- CI validates serialized artifacts, not Power BI Desktop runtime rendering or Power BI Service tenant behavior.
- Service sharing, refresh ownership, gateway, and production identity administration remain environment-specific responsibilities.
