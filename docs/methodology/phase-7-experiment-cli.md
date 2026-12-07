# Phase 7 — Local experiment-record CLI (Batch 2.2)

Minimal local CLI over the Batch 2.1 create-only store and A4 validator. No UI, Neon, live AI, or network calls.

## Commands (exact syntax)

```text
npx tsx scripts/experiment-cli.ts draft --id <experimentId> --question <text> [--store-dir <dir>]
npx tsx scripts/experiment-cli.ts validate --id <experimentId> [--store-dir <dir>]
npx tsx scripts/experiment-cli.ts export --id <experimentId> [--store-dir <dir>]
```

Package shortcuts:

```text
npm run experiment:draft -- --id <id> --question "<text>"
npm run experiment:validate -- --id <id>
npm run experiment:export -- --id <id>
```

Exit codes: `0` success · `1` operational failure (not found, validation, duplicate) · `2` usage / argument error.

## Store location and IDs

- Default store: `<cwd>/.gryps-experiments/` (gitignored).
- Tests and local isolation: pass `--store-dir` to an absolute temporary directory.
- IDs follow the store rules (safe key, not a filename). The store always appends `.json`.
- Create-only: `draft` never replaces an existing ID (`already_exists`; existing bytes unchanged).

## Behaviour

| Command | Behaviour |
|---|---|
| `draft` | Builds `createEmptyExperimentDraft`, appends a synthetic/local shell note, validates via A4, saves via the store. |
| `validate` | Loads and re-validates; prints status fields or structured store/validation errors. Does not crash on missing/invalid files. |
| `export` | Loads and re-validates; prints pretty JSON to **stdout** only. Refuses invalid records (non-zero exit, no JSON on stdout). No filesystem export path in this batch. |

UNKNOWN / independence / evidence classifications are not silently rewritten; the CLI persists and emits the store/validator representation as-is.

## Synthetic-only status

CLI drafts and verify fixtures are synthetic/local shells. They are not partner data, real field claims, or operational evidence. Schema validation is not research or field validation.

## Explicit exclusions

- UI / web routes / HTTP APIs
- Neon or any database persistence
- Live AI or paid / external API calls
- Arbitrary filesystem export paths
- Replacement/overwrite of existing records
- Changes to Model v0.4 scoring or A4 schema/validator
