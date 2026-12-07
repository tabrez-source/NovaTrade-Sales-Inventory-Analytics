# Local SQL evidence automation

## Purpose and scope

Collect the existing Reference 08 catalog audit with one CMD command, record the
exact source revision and hashes, stop on errors, and preserve each run separately.
This is the first automation stage for NovaTrade V2. It is not an automated ETL,
backup, restore, Power BI refresh, or deployment pipeline.

The existing Power BI CI workflow gains a Windows smoke-test job for this runner.
Tests substitute a fake SQLCMD executable; GitHub does not connect to a local
database. Existing PBIP and governance validation remains in the same workflow.

## Responsibilities

| Component | Responsibility |
|---|---|
| CMD entry point | Launch the local audit from any current directory |
| Windows PowerShell helper | Resolve paths, record provenance, invoke SQLCMD, check completion, write a manifest |
| Local SQL Server | Provide catalog and backup-history evidence through read-only queries |
| GitHub | Version scripts and test source changes on hosted runners |
| Analyst with AI assistance | Review evidence, explain exceptions, and develop reviewed changes |

A chat assistant is not a permanently running service on the laptop. In this
version the user starts the command and supplies the resulting evidence for review.
Unattended AI analysis would require a separate integration, credentials, operating
costs, and explicit execution boundaries; it is deferred.

## Run locally

Use a separate checkout of the feature branch while this change is in draft.
Do not overwrite or reset an existing V1 checkout. Prerequisites are Windows,
Windows PowerShell 5.1, Git, SQLCMD on PATH, and an authorised Windows login able
to read the three local NovaTrade catalogs and the relevant msdb backup history.

From the checkout root in CMD:

```cmd
scripts\automation\run-audit.cmd
echo %ERRORLEVEL%
```

The helper resolves the SQL filename from its own location. The user does not
need to rename downloads or construct SQL input/output paths.

Each run writes a unique UTC timestamp and GUID folder under
`NovaTrade-Local-Evidence` beside the checkout. The console prints the full path.
The evidence folder is outside Git, and each run contains:

- `NovaTrade_Ref08_Evidence.txt`: SQLCMD output, UTF-16 with a byte-order mark.
- `sqlcmd.stdout.txt` and `sqlcmd.stderr.txt`: execution diagnostics when SQLCMD ran.
- `run.json`: times, Git revision, working-tree state, source/evidence SHA-256,
  SQLCMD exit code, collection status, and a human-readable result.

Exit code zero and `COLLECTED` mean that SQLCMD returned zero and all three database
section markers plus the completion marker were present. They do not prove correct
business data, complete catalog visibility, valid backups, or successful restore.
`recovery_readiness` always remains `NOT_ASSESSED` in this stage.
Catalog visibility depends on the executing login's permissions. The source hash
identifies the SQL that was executed; it is not a SQL permission sandbox.

If PowerShell blocks a downloaded script, inspect it and use an authorised local
script policy. The launcher does not change machine policy or bypass it.

## Review and integration

1. Review the branch and CI results before using its code against the local server.
2. Run the local audit and inspect `run.json`; retain failed-run diagnostics.
3. Share the evidence privately with the reviewer. Do not commit full catalogs,
   personal paths, credentials, or database backups to the public repository.
4. Record reviewed findings in the development ledger without claiming that
   collection success implies a business-rule or recovery pass.
5. Establish backup and separate restore evidence before any V2 deployment.

The script targets `localhost` using Windows authentication and the existing local
certificate-trust option. It does not accept remote server names or arbitrary SQL
input, run V1 rebuild scripts, pull new code, push files, install a scheduled task,
refresh Power BI, or change any database. Windows authentication still uses the
login's permissions; review any subsequent SQL changes before execution.

The repository is public. Keep GitHub-hosted tests separate from laptop execution;
do not attach the personal laptop as a public repository's self-hosted runner.
See [GitHub runner guidance](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners).

## Validation and next stages

The Windows CI test uses an isolated temporary checkout with spaces in its path.
It exercises success, nonzero SQLCMD exit despite a completion marker, missing
completion marker, missing output, and missing SQL file. It checks that every run
has separate evidence and never claims recovery readiness. No live SQL is tested.

The original Reference 08 was executed separately on the development machine;
this automated wrapper needs its own real local run before being called verified.

Later stages can add backup/restore verification and V2-only loads, with explicit
targets and reconciliation gates. Task Scheduler can invoke a validated local
command once unattended execution is useful. Power BI refresh follows validated
warehouse data and requires its own supported runtime and connection setup.
