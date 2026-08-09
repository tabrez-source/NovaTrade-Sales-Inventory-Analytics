# Data model

## Model contract

The Power BI model is an Import-mode, two-fact star schema. Relationships are active, one-to-many, and single-direction from dimensions to facts. Auto Date/Time is disabled, and reusable DAX is centralized in the `Measuress` table.

![Data Model Overview](../../assets/screenshots/06-data-model-overview.png)

## Star schema

```mermaid
erDiagram
    DIM_DATE ||--o{ FACT_SALES : OrderDateKey
    DIM_PRODUCT ||--o{ FACT_SALES : ProductKey
    DIM_DISTRIBUTOR ||--o{ FACT_SALES : DistributorKey
    DIM_SALES_HEAD ||--o{ FACT_SALES : SalesHeadKey
    DIM_BRANCH ||--o{ FACT_SALES : BranchKey
    DIM_GODOWN ||--o{ FACT_SALES : FulfillmentGodownKey
    DIM_DATE ||--o{ FACT_INVENTORY_MOVEMENT : MovementDateKey
    DIM_PRODUCT ||--o{ FACT_INVENTORY_MOVEMENT : ProductKey
    DIM_FROM_GODOWN ||--o{ FACT_INVENTORY_MOVEMENT : FromGodownKey
    DIM_TO_GODOWN ||--o{ FACT_INVENTORY_MOVEMENT : ToGodownKey
    DIM_BRANCH ||--o{ FACT_INVENTORY_MOVEMENT : MovementBranchID
```

Diagram source: [`assets/diagrams/star-schema.mmd`](../../assets/diagrams/star-schema.mmd).

## Fact tables

| Table | Declared grain | Primary analytical fields | Main uses |
|---|---|---|---|
| `fact FactSales` | One sales-order line | Order, date, product, distributor, Sales Head, branch, fulfilment godown, quantity, price, discount, line total, status, territory flags | Revenue, orders, units, product and territory analysis |
| `fact FactInventoryMovement` | One inventory movement | Movement date/type, product, from/to godown, inward/outward/transfer quantity, reference, movement godown/branch | Movement flow, replenishment pressure, godown and product diagnostics |

## Dimension tables

| Table | Role | Important attributes |
|---|---|---|
| `dim DimDate` | Conformed calendar | DateKey, Date, Year, Quarter, MonthNumber, MonthName, YearMonth |
| `dim DimProduct` | Conformed product | Product, SKU, category, model, specification, package quantity, base price, active flag |
| `dim DimBranch` | Conformed branch/region and RLS propagation | Branch, city, state, region, head-branch flag, active flag |
| `dim DimDistributor` | Sales customer/distributor | Distributor, geography, home/reporting region, assigned Sales Head, credit/activity fields |
| `dim DimSalesHead` | Sales ownership | Sales Head, home branch, region, active flag |
| `dim DimGodown` | Sales fulfilment location | Godown, branch, city/state, main/active flags |
| `dim DimFromGodown` | Inventory source role | Role-playing copy for source location |
| `dim DimToGodown` | Inventory destination role | Role-playing copy for destination location |
| `Security UserAccess` | Hidden RLS mapping | Synthetic UPN, persona, scope, branch, region, active flag |

## Relationship inventory

| # | From fact column | To dimension column | Purpose |
|---:|---|---|---|
| 1 | `FactSales[OrderDateKey]` | `DimDate[DateKey]` | Sales time analysis |
| 2 | `FactSales[ProductKey]` | `DimProduct[ProductKey]` | Product/category sales |
| 3 | `FactSales[BranchKey]` | `DimBranch[BranchKey]` | Sales branch and RLS |
| 4 | `FactSales[FulfillmentGodownKey]` | `DimGodown[GodownKey]` | Fulfilment analysis |
| 5 | `FactSales[SalesHeadKey]` | `DimSalesHead[SalesHeadKey]` | Sales ownership |
| 6 | `FactSales[DistributorKey]` | `DimDistributor[DistributorKey]` | Distributor analysis |
| 7 | `FactInventoryMovement[MovementDateKey]` | `DimDate[DateKey]` | Movement time analysis |
| 8 | `FactInventoryMovement[ProductKey]` | `DimProduct[ProductKey]` | Product movement analysis |
| 9 | `FactInventoryMovement[ToGodownKey]` | `DimToGodown[GodownKey]` | Destination role |
| 10 | `FactInventoryMovement[FromGodownKey]` | `DimFromGodown[GodownKey]` | Source role |
| 11 | `FactInventoryMovement[MovementBranchID]` | `DimBranch[BranchID]` | Movement branch and RLS |

## Data dictionary summary

| Object | Columns | Key design note |
|---|---:|---|
| `FactSales` | 18 | Line-level fact with one calculated territory label |
| `FactInventoryMovement` | 18 | Movement fact with calculated operational godown and branch mapping |
| `DimDate` | 9 | Calendar sorting supports MonthName → MonthNumber |
| `DimProduct` | 11 | 125 approved products across six categories |
| `DimDistributor` | 16 | 200 synthetic distributors and corrected reporting-region mapping |
| `DimBranch` | 9 | Four branches and four regions |
| `DimGodown` / role copies | 9 each | Seven physical godowns represented by fulfilment/from/to roles |
| `DimSalesHead` | 7 | One synthetic Sales Head per branch |
| `Security UserAccess` | 6 | Six synthetic access grants |
| `Measuress` | 1 physical column + 81 measures | Central reusable calculation layer |

## Calculated movement mapping

`MovementGodown` maps inward rows to the destination and outward rows to the source. `MovementBranchID` uses the same direction-aware logic and provides the relationship through which branch RLS reaches inventory movements.

## Known model boundaries

- The semantic model does not load the generated inventory snapshot.
- Transfer quantity exists in the warehouse/model contract but the current loaded fact contains no transfer rows.
- The development SQL Server connection is serialized in the PBIP and must be updated for another environment.
- The table name `Measuress` is retained to avoid a high-risk semantic rename before the first release; documentation consistently refers to it as the measures table.
