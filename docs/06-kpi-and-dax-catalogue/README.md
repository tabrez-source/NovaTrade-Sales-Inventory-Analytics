# KPI and DAX catalogue

## Calculation approach

NovaTrade centralizes 81 explicit measures in the `Measuress` table. Foundation measures are built before time intelligence, ratios, rankings, decision signals, validation, and RLS diagnostics. Ratios use safe division, and time intelligence uses the dedicated date dimension.

## Key business measures

| Measure | Definition | Interpretation |
|---|---|---|
| `Total Sales` | Sum of sales-line total | Synthetic gross sales/order value in current context |
| `Total Quantity Sold` | Sum of sales-line quantity | Units represented by selected order lines |
| `Sales Order Count` | Distinct SalesOrderID | Order count without line duplication |
| `Average Order Value` | Total Sales ÷ Sales Order Count | Average gross value per order |
| `Active Distributors` | Distinct distributors with fact rows | Distributor reach in current context |
| `Previous Year Sales` | Comparable prior-year Total Sales | Baseline for YoY analysis |
| `YoY Sales Change %` | (Current − Previous) ÷ Previous | Signed growth; blank when comparison is unavailable |
| `Assigned-Region Sales` | Sales where cross-region flag is false | Revenue within the assigned regional contract |
| `Cross Region Sales` | Sales where cross-region flag is true | Revenue outside the assigned regional match |
| `Cross Region Sales %` | Cross Region Sales ÷ Total Sales | Territory reach share |
| `Net Movement Quantity` | Inward − Outward | Movement balance, not Stock on Hand |
| `Inbound Coverage %` | Inward ÷ Outward | Receipt coverage of outbound movement |
| `Products with Flow Deficit` | Count of products with Net Movement < 0 | Products requiring movement review |
| `Revenue at Flow Risk %` | Revenue from growing products with negative flow ÷ Total Sales | Revenue linked to replenishment-pressure signals |
| `Declining Product Revenue %` | Revenue from negative-growth products ÷ Total Sales | Current revenue exposed to declining product momentum |
| `Management Action` | Rule-based product triage | Protect growth, recover demand, or monitor |

## Validation identities

| Identity | Expected condition |
|---|---|
| Sales partition | `Total Sales = Assigned-Region Sales + Cross Region Sales` |
| Average order value | `Total Sales = Average Order Value × Sales Order Count` within rounding tolerance |
| Relationship integrity | Active fact foreign keys resolve to dimensions |
| Net flow | `Net Movement Quantity = Inward − Outward` |
| Movement classification | Raw movement quantity reconciles to inward + outward + transfer |
| Product coverage | Products sold do not exceed catalog and coverage remains 0–100% |

## Measure folders and inventory

### `01_FoundationKPIs` — 5

- `Total Sales`
- `Total Quantity Sold`
- `Sales Order Count`
- `Average Line Sales`
- `Active Distributors`

### `02_Time Intelligence` — 9

- `Sales YTD`
- `Previous Month Sales`
- `MoM Sales Change`
- `MoM Sales Change %`
- `Previous Year Sales`
- `YoY Sales Change`
- `YoY Sales Change %`
- `YoY Sales Growth Display`
- `Running Total Sales`

### `03_Inventory` — 6

- `Total Inward Quantity`
- `Total Outward Quantity`
- `Total Transfer Quantity`
- `Net Movement Quantity`
- `Total Movement Quantity`
- `Movement Row Count`

### `04_Validation` — 5

- `Sales Row Count`
- `Inventory Row Count`
- `Distinct Products Sold`
- `Distinct Sales Heads`
- `Distinct Branches`

### `05_Sales Analysis` — 4

- `Average Order Value`
- `Average Movement Quantity`
- `Sales per Active Distributor`
- `Average Selling Price`

### `06_Ranking & Contribution` — 10

- `Product Rank by Sales`
- `Distributor Rank by Sales`
- `Sales Head Rank by Sales`
- `Sales Head Sales Contribution %`
- `Distributor Sales Contribution %`
- `Region Sales Contribution %`
- `Product Sales Contribution within category%`
- `Category Sales Contribution %`
- `Product Quantity Contribution %`
- `Product Sales Contribution %`

### `07_Management Insights` — 5

- `Cross Region Sales`
- `Cross Region Sales %`
- `Assigned-Region Sales`
- `Outside Assigned Sales Head Sales`
- `Outside Assigned Sales Head Sales %`

### `08_Product Performance` — 5

- `Product Catalog Count`
- `Product Coverage %`
- `Product Coverage Display`
- `Product Portfolio Contribution %`
- `Top Category Revenue Share`

### `09_Inventory Operations` — 2

- `Inbound Coverage %`
- `Products with Flow Deficit`

### `10_Management Decision Center` — 9

- `Growing Products at Flow Risk`
- `Revenue at Flow Risk`
- `Revenue at Flow Risk %`
- `Declining Products`
- `Declining Product Revenue`
- `Declining Product Revenue %`
- `Previous Year Cross Region Sales %`
- `Cross Region Exposure Change`
- `Management Action`

### `11_Report Validation` — 18

- `Validation Sales Split Variance`
- `Validation Sales Split Status`
- `Validation AOV Variance`
- `Validation AOV Status`
- `Validation Sales Orphan Rows`
- `Validation Inventory Orphan Rows`
- `Validation Orphan Fact Rows`
- `Validation Relationship Integrity Status`
- `Validation Net Flow Variance`
- `Validation Net Flow Status`
- `Validation Raw Movement Quantity`
- `Validation Movement Classification Variance`
- `Validation Movement Classification Status`
- `Validation Product Coverage Status`
- `Validation Tests Run`
- `Validation Tests Passed`
- `Validation Tests Failed`
- `Validation Overall Status`

### `12_RLS Validation` — 3

- `RLS Effective User`
- `RLS Visible Branch Count`
- `RLS Visible Branches`

## Maintenance rule

The TMDL source is authoritative. Any measure addition or definition change must update the affected report/validation contract and pass the full QA runner. Metric names may be translated for business-facing visuals, but the underlying definition must remain traceable.
