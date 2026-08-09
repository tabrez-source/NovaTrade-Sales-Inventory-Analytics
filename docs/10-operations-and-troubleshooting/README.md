# Operations and troubleshooting

## Prerequisites

| Component | Recommended version/use |
|---|---|
| Windows | Power BI Desktop and SQL Server development environment |
| Power BI Desktop | Current version compatible with the checked-in PBIP schemas |
| SQL Server + SSMS | Local staging, OLTP, and warehouse execution |
| Python | 3.11+ |
| pandas | Install from `requirements.txt` |
| Node.js | 22+ for QA scripts |
| Git | Source control and release workflow |

## Local workspace

Use one version-controlled repository and one sibling private folder:

```text
NovaTrade/
├── NovaTrade-Sales-Inventory-Analytics/   # Git repository
└── NovaTrade-Private/                     # Never commit
    ├── backups/
    ├── database-backups/
    ├── full-data/
    ├── powerbi-service-exports/
    ├── raw-validation-evidence/
    ├── release-archives/
    ├── secrets/
    └── temporary-files/
```

From the repository root, create the private sibling safely with:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup\initialize-local-workspace.ps1
```

The script creates missing directories only; it does not delete or overwrite files.

If the existing local repository is named `NovaTrade-Report-Governance`, close Power BI Desktop and rename the directory to `NovaTrade-Sales-Inventory-Analytics` only after the release branch is clean and pushed. Git history and the remote are not affected by a parent-folder rename.

## Data generation

1. Create/activate a Python virtual environment.
2. Run `pip install -r requirements.txt`.
3. Place the full seed at `data/seed/product_master_seed.csv`.
4. Run these scripts in numeric order:

```text
scripts/data/01_generate_master_data.py
scripts/data/02_generate_business_master.py
scripts/data/03_generate_price_data.py
scripts/data/04_generate_sales_data.py
scripts/data/05_generate_inventory_data.py
scripts/data/06_prepare_sql_load_files.py
```

Generated CSV/TSV output is intentionally ignored by Git. The checked-in example seed creates only a miniature demonstration and will not reproduce the portfolio totals or final PBIP data.

## SQL execution

Run folders in order:

1. `sql/01-staging/`
2. `sql/02-oltp/`
3. `sql/03-data-warehouse/`

For `04_bulk_insert_data.sql`, enable SQLCMD mode and set `DataRoot` to the absolute `data/sql_load` directory visible to the SQL Server service account. A path visible to the Windows user is not sufficient when SQL Server runs under another service identity.

Run the validation script at the end of each stage and investigate exceptions before continuing.

## Power BI connection

The PBIP contains the development SQL Server connection used during authoring. On another machine:

1. Open `powerbi/NovaTrade.pbip`.
2. Use **Transform data → Data source settings**.
3. Replace the development server with the local SQL Server instance containing `NovaTrade_DW`.
4. Apply credentials through Power BI; never store passwords in repository files.
5. Refresh and rerun Desktop validation before saving.

## QA

```powershell
node scripts/qa/run-all-validations.mjs .
git diff --check
git status --short
```

Keep Power BI Desktop closed when applying mechanical source changes or investigating unexpected PBIP serialization. Desktop may rewrite many generated files when it saves.

## Common problems

| Symptom | Likely cause | Safe response |
|---|---|---|
| `BULK INSERT` cannot open file | Wrong DataRoot or SQL Server service lacks permission | Verify the resolved path and grant read access to the service identity |
| Generator cannot find product seed | Full seed is local-only | Place it at the documented path or use the miniature example knowingly |
| Power BI shows credential/source error | PBIP references another SQL instance | Update Data source settings and refresh |
| Hundreds of TMDL/JSON changes after save | Desktop serialization or line endings | Close Desktop, compare with `--ignore-space-at-eol`, preserve meaningful changes only |
| Dynamic RLS shows all branches | Role not selected or test UPN entered incorrectly | Select only `Dynamic Regional Access` and enter an exact mapped `.example` UPN |
| Unknown user still sees rows | Elevated workspace access or static/helper role applied | Test as a consumer/viewer and remove temporary roles |
| YoY is blank for 2020 | No 2019 comparison period | Expected; display `N/A` rather than inventing a baseline |
| Negative Net Stock Flow | Outbound movement exceeds inward movement in context | Investigate flow; do not label it Stock on Hand or confirmed stockout |
| CI does not run for a change | File path is outside workflow triggers | Confirm workflow path filters; use manual dispatch when appropriate |

## Recovery rules

- Preserve a clean pushed checkpoint before restructuring or Desktop reserialization.
- Never delete raw evidence or a temporary role until it has been archived outside Git and its replacement validation is recorded.
- Do not use destructive Git recovery against a dirty worktree.
- If local and remote branch heads differ, stop and compare before pushing.
