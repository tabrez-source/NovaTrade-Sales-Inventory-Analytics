# Scripts

| Folder | Purpose |
|---|---|
| `data/` | Generate synthetic master, pricing, sales, dispatch, movement, and SQL-load files |
| `powerbi/` | Deterministically build or repair report pages and governance assets |
| `qa/` | Validate PBIP structure, page contracts, RLS, accessibility, and package hygiene |
| `setup/` | Initialize safe local-only workspace directories |

Run data scripts in numeric order. Power BI builder scripts should be treated as source transformations: start from a clean branch, keep Desktop closed, inspect the diff, and run all QA afterward.

For the static/PDF readability layer, run the deterministic report-only transformation before QA:

```bash
node scripts/powerbi/build-static-readability.mjs .
```

This transformation adds direct values or category labels only where the public report otherwise depends on hover. It does not modify the semantic model, DAX, relationships, or RLS.

```bash
node scripts/qa/run-all-validations.mjs .
```
