# Business requirements

## Business problem

Sales, product, territory, and inventory-movement evidence is difficult to use when it remains distributed across transaction files and operational tables. Leadership needs a consistent view that separates outcome metrics from diagnostic signals, shows who or what drives change, and identifies exceptions that require follow-up.

## Business processes and grains

| Process | Source event | Analytical grain |
|---|---|---|
| Sales | Sales order and sales order item | One sales-order line in `FactSales` |
| Fulfilment | Dispatch linked to a sales order | Used to enrich operational flow; not a standalone report fact |
| Inventory movement | Inward or outward movement | One movement in `FactInventoryMovement` |
| Pricing | Product price effective period | Applied during synthetic order generation |
| Scheme | Seasonal turnover scheme and slab | Operational context; not a current Power BI fact |
| Security | User-to-scope mapping | One active or inactive access grant per synthetic persona/scope |

## Required business questions

### Executive

- How much revenue, quantity, and order activity occurred?
- How did the selected year compare with the previous year?
- Which products, regions, and Sales Heads drove performance?
- What proportion of revenue occurred across assigned regional boundaries?
- Which exceptions require deeper review?

### Sales

- Which reporting regions, Sales Heads, and distributors contributed most?
- Is momentum improving or declining versus the comparable prior year?
- Is cross-region activity broad or concentrated?
- Are results dependent on a small number of distributors?

### Product

- Which categories and products drive revenue and volume?
- Is category performance price-led or volume-led?
- Which categories are growing or declining?
- How much of the catalog is active in the selected context?

### Inventory operations

- When does outbound movement exceed inward movement?
- Which products and godowns show the largest movement deficit?
- Which product–godown combinations should be investigated first?

### Management

- Which growing products have negative Net Stock Flow?
- How much selected revenue is linked to those products?
- Which owners or categories are associated with the exposure?
- Which products should be triaged as protect growth, recover demand, or monitor?

## Core KPI contract

| KPI | Business definition | Important guardrail |
|---|---|---|
| Sales Revenue | Sum of `FactSales[LineTotal]` | Includes the order statuses present in the fact; not net recognized revenue |
| Units Sold | Sum of sales-line quantity | Uses sales order-line grain |
| Sales Orders | Distinct count of SalesOrderID | Prevents order-line duplication |
| Average Order Value | Sales Revenue divided by Sales Orders | Blank-safe division |
| Active Distributors | Distinct distributors with sales in current context | Activity is transaction-based, not master-status-based |
| YoY Sales Growth | Current sales versus comparable prior-year sales | First year is blank/`N/A` when no prior period exists |
| Cross-Region Revenue Share | Cross-region sales divided by selected sales | Measures reach, not account reassignment |
| Net Stock Flow | Inward Units minus Outward Units | Not Stock on Hand |
| Inbound Coverage | Inward Units divided by Outward Units | Movement coverage, not service level |
| Products with Flow Deficit | Products whose contextual Net Stock Flow is negative | Investigation count, not confirmed shortage |
| Growing Products Under Pressure | Positive product YoY growth and negative Net Stock Flow | Signal only; no opening stock or lead time |
| Declining Revenue Exposure | Revenue from products with negative YoY growth divided by selected revenue | Does not establish causal decline |

The complete definitions and measure inventory are in the [KPI and DAX catalogue](../06-kpi-and-dax-catalogue/README.md).

## Business rules

1. Date analysis uses `DimDate`; Auto Date/Time is disabled.
2. A Year slicer is single-select and required on decision pages that use YoY logic.
3. Reporting Region is a deterministic West/South/North/East mapping for the synthetic model.
4. Assigned-region plus cross-region revenue must reconcile to total sales under identical filters.
5. Net Stock Flow must reconcile to Inward Units minus Outward Units.
6. Product coverage cannot exceed the 125-product approved catalog.
7. Unknown or inactive RLS identities must return no business rows.
8. Global personas can see all branches; regional personas can see only mapped branches.
9. No profitability, stockout, target-attainment, forecast, or production-deployment claim may be made without supporting data and validation.

## Non-functional requirements

- Source-controlled PBIP, PBIR, and TMDL assets.
- Deterministic report builder scripts for repeatable serialized changes.
- Automated structural, page, model, RLS, accessibility, and packaging checks.
- 1440 × 810 report canvas with consistent navigation and visual language.
- Alt text, logical keyboard order, accessible contrast, and non-color-only meaning.
- No real identity, credentials, full generated data, backup, or local cache in Git.
- Recruiter-facing documentation must distinguish implemented, tested, and planned work.
