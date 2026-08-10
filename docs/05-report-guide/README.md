# Report guide

## Report structure

NovaTrade uses a 1440 × 810 canvas, a shared navigation rail, consistent metric language, strict Year selection where YoY comparison is required, and accessible keyboard/alt-text behavior. Five pages are public; the remaining pages support governance, security, validation, and design maintenance.

## Public analytical pages

### 1. Executive Overview

**Question:** What happened, what drove it, and where should leadership investigate?

- KPIs: Sales Revenue, Units Sold, Average Order Value, Sales Orders, Active Distributors.
- Diagnostics: monthly trend, assigned versus cross-region sales, order status, top categories, Sales Heads, and regions.
- Filters: Year and Physical Region.
- Guardrail: cross-region activity represents sales reach; it does not prove account reassignment.

![Executive Overview](../../assets/screenshots/01-executive-overview.png)

### 2. Sales Performance

**Question:** Which territories, Sales Heads, and distributors drove momentum?

- KPIs: Sales Revenue, Sales Orders, Average Order Value, YoY Sales Growth, Active Distributors.
- Diagnostics: selected-year versus prior-year trend, territory mix, reporting-region growth, Sales Head ranking, and Top 5 distributors.
- Filters: strict Year and corrected Reporting Region.
- Guardrail: the first year shows `N/A` when no prior-year comparison exists.

![Sales Performance](../../assets/screenshots/02-sales-performance.png)

### 3. Product Performance

**Question:** Which categories and products drive revenue, volume, growth, and concentration?

- KPIs: Sales Revenue, Units Sold, Product Coverage, Average Selling Price, Top Category Revenue Share.
- Diagnostics: category YoY growth, Top 10 products, category price-volume matrix, and product portfolio detail.
- Filters: strict Year and Reporting Region.
- Guardrail: the approved catalog is 125 products; the earlier 200 figure belongs to distributors.

![Product Performance](../../assets/screenshots/03-product-performance.png)

### 4. Inventory Operations

**Question:** Where do receipts and outbound movement indicate replenishment pressure?

- KPIs: Inward Units, Outward Units, Net Stock Flow, Inbound Coverage, Products with Flow Deficit.
- Diagnostics: monthly flow, Top 10 products by outbound units, godown deficit ranking, and product–godown watchlist.
- Filters: strict Year and fact-backed Operational Godown.
- Guardrail: Net Stock Flow is movement, not Stock on Hand; no stockout claim is supported.

![Inventory Operations](../../assets/screenshots/04-inventory-operations.png)

### 5. Management Insights

**Question:** Which measurable sales and replenishment exceptions require ownership and follow-up?

- KPIs: YoY Sales Growth, Growing Products Under Pressure, Pressure-Exposed Revenue Share, Cross-Region Revenue Share, Declining Revenue Exposure.
- Diagnostics: pressure-exposed revenue by category, Sales Head growth, and a deterministic product action queue.
- Filters: strict Year and shared Product Category.
- Guardrail: action labels prioritize investigation; they do not authorize purchasing, pricing, or territory changes.

![Management Insights](../../assets/screenshots/05-management-insights.png)

## Hidden governance and support pages

| Page | Purpose |
|---|---|
| DAX & Measures Validation | Six filter-aware internal reconciliation tests |
| RLS Validation — All Time | Filter-free six-year branch access and KPI reconciliation |
| Data Model Overview | Fact grains, relationship contract, model counts, and architecture |
| Business Logic & Notes | Metric definitions, rules, limitations, and supported claims |
| `00_UI Template` | Hidden design-system support page; not part of the analytical narrative |

## Interaction contract

- Year selection is single and required where year-over-year measures are used.
- Month labels sort by MonthNumber rather than alphabetical order.
- Top-N rankings remain filter-responsive.
- Navigation buttons are keyboard-accessible and use unique tab-order positions.
- Colors reinforce meaning but titles, legends, labels, and alt text carry the same information.
- Ranked values use compact display units without changing the underlying measure.
- Primary chart values and category identities remain readable in static screenshots and PDF exports; tooltips add secondary context only.
- Release evidence uses the canonical `Year = 2025` and secondary slicer `All` state on every public page.
- Hidden governance pages are excluded from standard consumer tabs.

## Static export contract

- Monthly single-series trends show compact direct values.
- The selected-year sales trend is labelled directly while the prior-year line remains a quieter shape comparator.
- The two-series inventory trend labels both flows with opposite label positions.
- Stacked monthly revenue charts show compact totals instead of labelling every segment.
- The order-status donut uses percentage labels plus a complete right-side status legend.
- Top 10 product rankings use the compact ten-row density contract so the final row is visible without scrolling.
- The price-volume matrix is limited to the Top 6 revenue categories so its complete legend is visible; axes and bubble size carry the primary comparison, while the adjacent portfolio table retains full detail.
- The final PDF must still be exported from Power BI Desktop and checked for clipping, collisions, and auto-suppressed labels before release.

### Canonical export checklist

1. Set every public page to `Year = 2025`.
2. Set Physical Region, Reporting Region, Operational Godown, and Product Category to `All` on their respective pages.
3. Return every scrollable table to its first row.
4. Export the five public pages, then verify filters, titles, labels, legends, and the tenth ranked row in the PDF itself.

## Release evidence

The five public pages above, the [Data Model Overview](../../assets/screenshots/06-data-model-overview.png), and the [Mumbai RLS validation](../../assets/screenshots/07-rls-validation-mumbai.png) form the approved `v1.0.0` screenshot set. The repository intentionally excludes the historical Stage 2 image from current proof. Future captures must follow the [screenshot evidence rules](../../assets/screenshots/README.md#recapture-rules).
