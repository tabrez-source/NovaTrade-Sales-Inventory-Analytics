# Validation and accessibility

## Validation strategy

NovaTrade uses layered evidence. SQL validates data and relationships at each database handoff. Node.js validators inspect PBIP/PBIR/TMDL structure, page contracts, RLS, navigation, accessibility, and package hygiene. Power BI Desktop remains the runtime gate for rendering, interactions, DAX evaluation, and identity simulation.

## Current automated baseline

Validated on 2026-08-09 against commit `c45d5b3` before the documentation-packaging commit.

| Gate | Result | Evidence |
|---|---|---|
| PBIP repository structure | Passed | 543 JSON files, 10 pages, 527 visuals, 17 TMDL files |
| Executive Overview | Passed | 5 public pages, 5 hidden pages, valid Month sorting and navigation |
| Sales Performance | Passed | 55 visuals and approved KPI/diagnostic contract |
| Product Performance | Passed | 54 visuals and approved product contract |
| Inventory Operations | Passed | 54 visuals and approved movement contract |
| Management Insights | Passed | 53 visuals and approved exception contract |
| Governance pages | Passed | 6 tests, 18 validation measures, 11 active relationships |
| Dynamic RLS governance | Passed | 6 mappings, 2 protected tables, 8 security/movement fixtures |
| All-time RLS page | Passed | 53 visuals, zero slicers/filters, 18/18 data visuals with alt text |
| Final polish | Passed | 155 interactive/data visuals, no missing alt text, duplicate tab order, or out-of-canvas content |

The package validator added during this phase checks the new documentation structure, local links, excluded private artifacts, and release wording.

## Run all validators

```bash
node scripts/qa/run-all-validations.mjs .
```

Individual validators remain in `scripts/qa/` for focused diagnosis. The runner stops only after executing the full set and returns a non-zero exit code when any gate fails.

## SQL validation coverage

| Layer | Minimum checks |
|---|---|
| Staging | Row counts, duplicates, blanks, ranges, and business distributions |
| OLTP | Primary/foreign keys, required fields, orphan records, status validity, and dispatch/order exceptions |
| Warehouse | Dimension/fact counts, missing surrogate keys, duplicate grain, orphan keys, totals, quantities, and date coverage |
| Semantic model | Relationship paths, filter behavior, measure identities, blank safety, and time intelligence |

SQL validation scripts are co-located with each numbered SQL stage so the validation follows the data transformation it checks.

## Desktop acceptance gate

- Executive Overview opens as the saved landing page.
- Public pages render without clipped text, broken visuals, or unwanted scrollbars.
- 2020 YoY states display `N/A`; 2021 onward display comparable percentages.
- Selected-year and prior-year trend lines render with distinct styles.
- Month axes sort January through December.
- Rankings respond to slicers and show the intended Top N.
- Net Stock Flow reconciles to Inward minus Outward under identical filters.
- Governance test tiles show the expected status.
- Navigation, tooltips, cross-highlighting, keyboard order, and alt text work.
- RLS global, regional, and unknown personas return the expected branches and totals.

## Accessibility contract

- Warm ivory surfaces, navy structure, teal primary analysis, and gold secondary emphasis maintain checked contrast.
- Normal report text meets the documented WCAG AA contrast target; the minimum checked palette ratio is 5.81:1.
- Data and interactive visuals have descriptive alt text and positive, unique tab-order values.
- Meaning is repeated in titles, legends, labels, and alt text rather than encoded by color alone.
- Page-navigation controls are keyboard operable.
- The model architecture has a deliberate screen-reader reading sequence.

## Evidence boundaries

- Automated PBIP checks inspect serialized source; they cannot guarantee Power BI Desktop rendering.
- Desktop identity simulation proves DAX/RLS behavior but not multi-account Power BI Service assignment.
- Internal reconciliation proves model consistency, not certification of a real external source.
- The prior Microsoft PBIR schema check passed with zero errors/warnings on 2026-08-03; the command must be rerun on the final packaging commit before `v1.0.0` if the external CLI is available.
- Seven final-state screenshots were reviewed and added for `v1.0.0`: five public analytical pages, the model overview, and synthetic Mumbai RLS evidence.
