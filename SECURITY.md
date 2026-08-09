# Security policy

## Supported versions

Security fixes are applied to the current `main` branch and the active release candidate.

## Reporting a vulnerability

Do not publish credentials, personal data, access tokens, private screenshots, or exploitable details in a public issue. Use GitHub private vulnerability reporting when it is available for this repository. Otherwise, contact the maintainer through the repository owner's GitHub profile and provide only enough information to arrange a private channel.

## Portfolio security boundary

- All checked-in identities are synthetic and use the reserved `.example` domain.
- RLS examples demonstrate authorization logic; they are not production accounts.
- Secrets, full datasets, backups, local caches, Power BI binaries, and Service exports are excluded from version control.
- The project demonstrates security design and validation but is not represented as a production security certification.
