# NovaTrade documentation

The numbered folders form the primary reader journey. Historical working notes and prior validation snapshots are retained separately under `archive/`.

| Order | Guide | Purpose |
|---:|---|---|
| 1 | [Project overview](01-project-overview/README.md) | Scope, actors, status, disclosure, and success criteria |
| 2 | [Business requirements](02-business-requirements/README.md) | Decisions, processes, grains, KPIs, and rules |
| 3 | [Solution architecture](03-solution-architecture/README.md) | End-to-end flow and component responsibilities |
| 4 | [Data model](04-data-model/README.md) | Star schema, relationships, grains, and data dictionary |
| 5 | [Report guide](05-report-guide/README.md) | Page-by-page questions, visuals, filters, and caveats |
| 6 | [KPI and DAX catalogue](06-kpi-and-dax-catalogue/README.md) | Metric definitions and complete measure inventory |
| 7 | [Security and RLS](07-security-and-rls/README.md) | Dynamic access design, personas, validation, and limitations |
| 8 | [Validation and accessibility](08-validation-and-accessibility/README.md) | Automated gates, manual checks, evidence, and boundaries |
| 9 | [Deployment and CI/CD](09-deployment-and-cicd/README.md) | Branch, CI, Power BI Service, and release workflow |
| 10 | [Operations and troubleshooting](10-operations-and-troubleshooting/README.md) | Setup, execution, private files, and recovery |
| 11 | [Portfolio case study](11-portfolio-case-study/README.md) | Recruiter narrative, lessons, interview pitch, and release notes |

## Evidence classes

- **Implemented:** present in the repository and covered by automated or manual validation.
- **Desktop validated:** tested in Power BI Desktop against the imported model.
- **Service validated:** tested in Power BI Service within the documented account/workspace boundary.
- **Planned:** intentionally deferred and not claimed as complete.

See [archive guidance](archive/README.md) before relying on a historical note.
