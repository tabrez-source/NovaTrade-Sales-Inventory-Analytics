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

### 2. Sales Performance

**Question:** Which territories, Sales Heads, and distributors drove momentum?

- KPIs: Sales Revenue, Sales Orders, Average Order Value, YoY Sales Growth, Active Distributors.
- Diagnostics: selected-year versus prior-year trend, territory mix, reporting-region growth, Sales Head ranking, and Top 5 distributors.
- Filters: strict Year and corrected Reporting Region.
- Guardrail: the first year shows `N/A` when no prior-year comparison exists.

### 3. Product Performance

**Question:** Which categories and products drive revenue, volume, growth, and concentration?

- KPIs: Sales Revenue, Units Sold, Product Coverage, Average Selling Price, Top Category Revenue Share.
- Diagnostics: category YoY growth, Top 10 products, category price-volume matrix, and product portfolio detail.
- Filters: strict Year and Reporting Region.
- Guardrail: the approved catalog is 125 products; the earlier 200 figure belongs to distributors.

### 4. Inventory Operations

**Question:** Where do receipts and outbound movement indicate replenishment pressure?

- KPIs: Inward Units, Outward Units, Net Stock Flow, Inbound Coverage, Products with Flow Deficit.
- Diagnostics: monthly flow, Top 10 products by outbound units, godown deficit ranking, and product–godown watchlist.
- Filters: strict Year and fact-backed Operational Godown.
- Guardrail: Net Stock Flow is movement, not Stock on Hand; no stockout claim is supported.

### 5. Management Insights

**Question:** Which measurable sales and replenishment exceptions require ownership and follow-up?

- KPIs: YoY Sales Growth, Growing Products Under Pressure, Pressure-Exposed Revenue Share, Cross-Region Revenue Share, Declining Revenue Exposure.
- Diagnostics: pressure-exposed revenue by category, Sales Head growth, and a deterministic product action queue.
- Filters: strict Year and shared Product Category.
- Guardrail: action labels prioritize investigation; they do not authorize purchasing, pricing, or territory changes.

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
- Hidden governance pages are excluded from standard consumer tabs.

## Screenshot release gate

The repository intentionally does not use the historical Stage 2 image as current proof. Before `v1.0.0`, capture the five final public pages plus the model and RLS validation pages according to [`assets/screenshots/README.md`](../../assets/screenshots/README.md). Captures must show the final labels, no role-view banner unless the screenshot is RLS evidence, no personal UPN, and no clipped or loading visuals.
