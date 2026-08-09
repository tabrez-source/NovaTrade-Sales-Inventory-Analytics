# Security and row-level security

## Objective

Dynamic branch-level RLS limits sales and inventory movement data according to the signed-in synthetic persona. The design supports global and regional scopes and intentionally fails closed for unknown or inactive identities.

## Security flow

```mermaid
flowchart TD
    A["USERPRINCIPALNAME()"] --> B["Security UserAccess"]
    B --> C{"Active matching grant?"}
    C -->|Global| D["All DimBranch rows"]
    C -->|Regional| E["Mapped DimBranch row"]
    C -->|No match| F["No DimBranch rows"]
    D --> G["FactSales + FactInventoryMovement"]
    E --> G
    F --> G
```

Diagram source: [`assets/diagrams/rls-flow.mmd`](../../assets/diagrams/rls-flow.mmd).

## Access mapping

All identities use the reserved `.example` domain.

| Persona | Scope | Branch visibility |
|---|---|---|
| `ceo@novatrade.example` | GLOBAL | All four branches |
| `manager@novatrade.example` | GLOBAL | All four branches |
| `sales.mumbai@novatrade.example` | REGION | Mumbai / West |
| `sales.chennai@novatrade.example` | REGION | Chennai / South |
| `sales.delhi@novatrade.example` | REGION | Delhi / North |
| `sales.kolkata@novatrade.example` | REGION | Kolkata / East |

The mapping table is hidden in the report model. Production implementations should source access grants from a governed identity/entitlement system rather than embed them in model source.

## Role logic

The `Dynamic Regional Access` role:

1. Normalizes `USERPRINCIPALNAME()` and the stored UPN using lower-case and trim behavior.
2. Filters `Security UserAccess` to the current active mapping.
3. Allows every `DimBranch` row when an active GLOBAL grant exists.
4. Allows only the matching BranchID for an active REGION grant.
5. Returns no branch rows when neither rule succeeds.

The filtered branch dimension reaches `FactSales` through BranchKey and `FactInventoryMovement` through the direction-aware MovementBranchID relationship.

## Validation personas

| Test | Expected visible branches | Expected outcome |
|---|---:|---|
| Unrestricted baseline | 4 | Full all-time totals |
| Dynamic CEO | 4 | Totals equal unrestricted baseline |
| Dynamic Mumbai | 1 | Mumbai row/data only |
| Dynamic unknown user | 0 | `NO ACCESS`; no business data |
| Automated inactive fixture | 0 | Fail closed |
| Static Branch 1 Service test | 1 | Branch 1 only; temporary role removed before release |

The approved release evidence below uses only the reserved synthetic Mumbai identity. It shows one visible branch, Mumbai-only reconciliation, and six-year totals isolated to West/Mumbai.

![RLS Validation — Mumbai](../../assets/screenshots/07-rls-validation-mumbai.png)

## Validated claims

- **Power BI Desktop:** global CEO, Mumbai regional, and unknown-user personas were manually validated on the hidden all-time page.
- **Automated repository QA:** global, regional, unknown, inactive, inward, outward, transfer-to, and fallback-from fixtures pass.
- **Power BI Service:** static branch-level behavior was validated with one account.
- **Not tested:** multiple real accounts assigned to the dynamic role in Power BI Service.

Public wording must retain that boundary. Desktop simulation proves model logic; it does not prove tenant identity assignment, workspace membership, app audiences, or every Service sharing path.

## Safe Service deployment sequence

1. Publish to a development workspace.
2. Assign only intended security groups/users to the dynamic role.
3. Confirm workspace roles do not bypass the intended consumer path.
4. Test an authorized regional identity, a global identity, an inactive identity, and an unexpected identity.
5. Verify both sales and inventory pages, not only one visual.
6. Record the identity, expected branches, observed branches, date, workspace, and tester.
7. Remove temporary static roles and personal test identities before release.

## Security limitations

- Embedded synthetic mappings are a portfolio fixture, not an enterprise entitlement store.
- RLS restricts rows; it does not replace workspace permissions, tenant controls, sensitivity labels, or data-loss prevention.
- Users with elevated workspace permissions may not experience RLS like report consumers.
- Raw screenshots containing personal UPNs remain outside version control.
