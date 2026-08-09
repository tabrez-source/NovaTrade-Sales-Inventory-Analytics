# Interview pitch

## 60-second version

NovaTrade is an end-to-end sales and inventory analytics portfolio platform for a synthetic product distributor. I generated six years of data in Python, loaded it through SQL Server staging and a normalized OLTP layer, built a two-fact dimensional warehouse, and created a governed Power BI model with 81 DAX measures. The report has five decision pages for executives, sales, products, inventory operations, and management exceptions. I also added validation pages, accessibility checks, GitHub CI, and dynamic branch-level RLS that filters both sales and inventory movement. One important design choice was removing unsupported closing-stock claims because the source did not contain authoritative opening stock. The project shows how I connect business questions, data modeling, analytics, security, and quality—not only how I build charts.

## Two-minute technical version

The sales fact is one order line and the inventory fact is one movement, so I kept them separate and used conformed Date, Product, and Branch dimensions. Sales has additional Distributor, Sales Head, and fulfilment-godown dimensions; inventory uses role-playing from/to godowns. All active relationships are one-to-many and single-direction.

I centralized 81 measures in a dedicated table, starting with revenue, units, orders, and movement, then added time intelligence, contributions, product coverage, management signals, validation identities, and RLS diagnostics. For inventory, I use inward minus outward as Net Stock Flow and explicitly state that it is not Stock on Hand.

Dynamic RLS evaluates `USERPRINCIPALNAME()` against a synthetic access mapping. It filters the shared Branch dimension, which reaches sales directly and inventory through a calculated movement branch. I manually validated executive, Mumbai, and unknown personas in Desktop, and the automated validator also checks inactive and movement-direction fixtures. Static branch behavior was tested in the Service, while multi-account dynamic Service assignment remains an honest limitation.

The PBIP, PBIR, and TMDL are version controlled. GitHub Actions runs structural, page, governance, RLS, accessibility, and repository-package validators before release.

## Safe positioning

> NovaTrade is an independent portfolio project using synthetic data. It demonstrates how a comparable distribution business could monitor sales and inventory movement. A real implementation would begin by validating authorized source data, agreeing definitions and ownership, and configuring refresh, security, and deployment controls.

## Do not claim

- Do not describe synthetic figures as a real company's performance.
- Do not call Net Stock Flow an inventory balance or stockout.
- Do not claim multi-account dynamic RLS was validated in Power BI Service.
- Do not call the solution production-deployed or fully automated.
- Do not say `v1.0.0` is released until the tag and GitHub Release are verified.
