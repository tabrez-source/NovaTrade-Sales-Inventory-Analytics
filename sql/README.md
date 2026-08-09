# SQL Server pipeline

Run the folders in numeric order. Each phase keeps its validation script beside the transformation it verifies.

| Stage | Database | Purpose |
|---:|---|---|
| 1 | `NovaTrade_Staging` | Source-shaped landing tables, bulk load, and initial data-quality checks |
| 2 | `NovaTrade_OLTP` | Normalized business entities, transactions, constraints, and relationship checks |
| 3 | `NovaTrade_DW` | Conformed dimensions, sales/movement facts, ETL, and warehouse reconciliation |

## Execution order

Follow the numeric filenames within each directory. Do not load a downstream stage until the prior stage validation has been reviewed.

`sql/01-staging/04_bulk_insert_data.sql` uses the SQLCMD variable `DataRoot`. Enable SQLCMD mode in SSMS and set it to the absolute local `data/sql_load` directory. SQL Server's service identity must have read access to the path.

## Validation principle

Expected versus actual counts, duplicate grain, required values, keys, orphan records, dates, statuses, amounts, and quantities should reconcile at every handoff. A documented source anomaly may be retained; an unexplained mismatch is a stop condition.
