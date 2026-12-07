# Deployment and CI/CD

## Delivery model

The [local SQL audit extension](local-audit-automation.md) adds one-command
evidence collection on Windows and a hosted smoke-test job in the existing CI.
It does not automate database loads, recovery, or Power BI refresh.

The repository treats the PBIP source as the deployable analytical artifact. GitHub validates serialized source before merge; Power BI Desktop provides the final runtime/render gate; Power BI Service deployment and identity assignment remain controlled manual steps for this portfolio release.

## CI flow

```mermaid
flowchart TD
    A["Pull request or main push"] --> B["Checkout exact commit"]
    B --> C["Changed-file formatting"]
    C --> D["Repository package checks"]
    D --> E["PBIP + RLS checks"]
    E --> F["Five page checkpoints"]
    F --> G["Governance + accessibility"]
    G --> H{"All green?"}
    H -->|Yes| I["Eligible for review/merge"]
    H -->|No| J["Fix and rerun"]
```

Diagram source: [`assets/diagrams/cicd-flow.mmd`](../../assets/diagrams/cicd-flow.mmd).

## GitHub Actions behavior

The `Power BI CI` workflow runs for relevant pull requests to `main`, pushes to `main`, and manual dispatches. It:

1. Checks out the exact PR head or pushed commit.
2. Uses Node.js 22.
3. Runs `git diff --check` on governed text paths while avoiding noisy Power BI-generated files where appropriate.
4. Validates repository packaging and local Markdown links.
5. Validates PBIP structure, RLS, the all-time RLS page, five analytical pages, governance pages, and final accessibility/polish.

CI has read-only repository permission and cancels superseded runs for the same ref.

## Branch and release workflow

```mermaid
flowchart TD
    A["Validated local change"] --> B["Release or feature branch"]
    B --> C["Focused commit"]
    C --> D["Push + draft PR"]
    D --> E["CI + evidence review"]
    E --> F["Merge to main"]
    F --> G["Tag v1.0.0"]
    G --> H["GitHub Release"]
```

For this release, `release/novatrade-v1-final-sync` is the integration branch. The sequence is:

1. Preserve the validated Power BI/RLS checkpoint.
2. Add the packaging and documentation commit.
3. Run every local validator and privacy/link check.
4. Push the exact commit and open a draft PR to `main`.
5. Confirm CI succeeds on that commit.
6. Review final screenshots and release notes.
7. Merge to `main`.
8. Rerun/verify CI on `main`.
9. Create annotated tag `v1.0.0` from the verified merge commit.
10. Publish the GitHub Release using the approved notes.

No tag or release should point to a commit older than the final PBIP and documentation state.

## Power BI Service path

### Implemented/tested

- The report has been published to Power BI Service.
- Static branch-level filtering was validated in the Service with one account.

### Release deployment checklist

1. Publish the verified PBIP from Power BI Desktop to a development workspace.
2. Confirm dataset/report names and ownership.
3. Configure credentials or gateway only through approved Service settings.
4. Assign the dynamic role to intended test identities/groups.
5. Validate global, regional, inactive, and unexpected identities.
6. Review workspace roles because elevated members can bypass consumer RLS behavior.
7. Confirm refresh and report navigation.
8. Promote/share only after evidence is recorded.

### Not claimed for `v1.0.0`

- Automated PBIP deployment to Power BI Service.
- Deployment pipelines across DEV/UAT/PROD.
- Scheduled refresh/gateway monitoring.
- Multi-account dynamic RLS in the Service.
- Mobile layouts, executive dashboard tiles, or production app audiences.

These remain valid future enhancements, not hidden requirements for a credible portfolio v1.
