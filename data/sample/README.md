# Sample data contract

The full synthetic seed and generated datasets are intentionally excluded from Git because they are large and are not required to inspect the analytical source. `product_master_seed.example.csv` is a six-row miniature that documents the input contract for `scripts/data/01_generate_master_data.py`.

To test the generator on a miniature dataset:

1. Create `data/seed/` locally.
2. Copy the example to `data/seed/product_master_seed.csv`.
3. Run the scripts in numeric order.

The miniature will produce structurally compatible files but will not reproduce the 125-product catalog, portfolio row counts, report totals, distributions, or final PBIP. Do not compare miniature output to release KPIs.

Expected seed columns:

| Column | Purpose |
|---|---|
| Status | `include` rows are generated |
| SKU | Unique product code |
| Category | Product category used for weighting and analysis |
| ModelNumber | Product/model identifier |
| Specification | Human-readable specification |
| PackageQty | Pack quantity |
| BasePrice | Starting price before synthetic history |
| PriceListDate | Source price-list date |
| PriceListBranch | Source branch/scope label |
