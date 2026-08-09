# Contributing

NovaTrade is maintained as a portfolio project, but focused corrections and
reproducibility improvements are welcome.

## Before opening a change

1. Check existing issues and confirm that the proposed change fits the documented business and metric contracts.
2. Do not introduce real customer, employee, company, credential, or production-system data.
3. Keep full/generated datasets, database backups, PBIX files, secrets, and raw validation screenshots out of Git.
4. Preserve the validated fact grains, single-direction star-schema relationships, and fail-closed RLS behavior unless the change explicitly redesigns and revalidates them.

## Validation

Run:

```bash
node scripts/qa/run-all-validations.mjs .
git diff --check
```

Power BI visual or semantic changes also require a Desktop render review and, when security is affected, the personas in the [RLS guide](docs/07-security-and-rls/README.md).

## Pull requests

- Keep the change focused and explain the business reason.
- State what changed, why it changed, and how it was tested.
- Use synthetic examples only.
- Update the affected documentation and changelog.
- Do not merge a release change until the required CI checks are green.
