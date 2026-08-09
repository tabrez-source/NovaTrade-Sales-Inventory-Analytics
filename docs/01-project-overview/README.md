# Project overview

## Purpose

NovaTrade demonstrates how a product-distribution business can move from source-shaped transaction files to governed, decision-ready analytics. The portfolio is designed to show business understanding, data engineering fundamentals, dimensional modeling, Power BI semantic modeling, DAX, report design, security, validation, accessibility, and source control as one connected system.

## Business scenario

The synthetic company imports and distributes consumer electrical products across India. Four branches and seven godowns serve distributors through assigned Sales Heads. Transactions cover sales orders, order lines, dispatches, pricing, schemes, inbound receipts, and outbound movements from 2020 through 2025.

## Primary users

| User | Decisions supported |
|---|---|
| Executive leadership | Review revenue, momentum, concentration, and major exceptions |
| Sales management | Compare regions, Sales Heads, distributors, and territory behavior |
| Product management | Review category/product performance, coverage, price-volume mix, and growth |
| Inventory operations | Investigate receipts, outbound movement, godown deficits, and product pressure |
| Analytics/BI team | Govern metrics, validate relationships, test RLS, and maintain the reporting layer |

## Implemented scope

- Deterministic Python-based generation for business master, pricing, sales, dispatch, and movement files.
- SQL Server staging layer that preserves source-shaped text values for validation and controlled conversion.
- Normalized OLTP model with entity, transaction, constraint, and integrity checks.
- Dimensional warehouse with two fact tables and conformed dimensions.
- Import-mode Power BI semantic model with centralized measures and disabled Auto Date/Time.
- Five public analytical pages plus model, rule, validation, RLS, and UI support pages.
- Dynamic branch-level RLS with global and regional scopes and fail-closed unknown-user behavior.
- Source-controlled PBIP/PBIR/TMDL assets with automated repository and report validators.

## Current status

| Lifecycle phase | Status | Evidence |
|---|---|---|
| Business definition | Complete | Requirements and metric contracts |
| Synthetic source generation | Implemented | Six Python scripts; full seed/data excluded from Git |
| SQL staging | Implemented | DDL, load, and data-quality SQL |
| OLTP | Implemented | Normalized DDL, load logic, and integrity checks |
| Dimensional warehouse | Implemented | Dimension/fact DDL, ETL, and reconciliation SQL |
| Semantic model and DAX | Implemented | TMDL model, 81 measures, 11 active relationships |
| Report experience | Desktop validated | Five public pages and hidden governance/security pages |
| Dynamic RLS | Desktop + automated validation | Desktop global/regional/unknown; automated inactive fixture |
| Static branch RLS | Service validated | Single-account static branch test |
| Multi-account dynamic Service RLS | Not tested | Explicitly excluded from public claims |
| Release `v1.0.0` | Candidate | Final screenshots, PR/CI, merge, tag, and Release remain |

## Success criteria

NovaTrade is successful when another analyst can:

1. Understand the business process and declared fact grains.
2. Trace data from generated files through staging, OLTP, warehouse, and Power BI.
3. Reproduce the main flow with an appropriate seed and local SQL Server instance.
4. Explain the major KPI definitions and source limitations.
5. Run the validators and interpret failures.
6. Demonstrate that regional users see only authorized branches.
7. Present the business value without representing synthetic evidence as production experience.

## Data disclosure

Every company, person, user identity, distributor, transaction, value, and result in this repository is synthetic or illustrative. Names such as NovaTrade are project identities only. The project is not affiliated with, commissioned by, or deployed for a real organization.

## Deliberate boundaries

- No authoritative opening-stock or Stock on Hand balance is available in the semantic model.
- The loaded movement fact contains inward and outward activity but no transfer rows.
- COGS, margin, targets, supplier lead time, forecast, and service-level data are unavailable.
- Net Stock Flow is a movement calculation, not an inventory balance or stockout proof.
- Replenishment Pressure is an investigation signal, not an automated purchase recommendation.
- CI validates repository structure and serialized report contracts; it does not execute SQL Server or the Power BI Desktop rendering engine.

These boundaries protect the credibility of the analysis by keeping every public claim tied to available evidence.
