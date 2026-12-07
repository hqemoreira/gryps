# Phase 7 — Local experiment-record store (Batch 2.1)

Technical note for the file-based store foundation. Schema and validator remain A4 (`phase-7-experiment-record-schema.md`, `lib/research/experiment-record.ts`).

## Purpose and location

- Working directory: `.gryps-experiments/` under the project root (gitignored).
- One JSON file per record: `<experimentId>.json`.
- Local deterministic persistence only — no network, Neon, or remote sync.

Tests inject an isolated absolute `storeDir` and must not touch the repo’s `.gryps-experiments/` data.

## Filename / ID rules

- Callers provide record IDs, not filenames. There is no separate filename argument.
- The store always appends `.json` (`<experimentId>.json`).
- IDs containing periods are allowed when accepted by the ID validator (e.g. `exp.v1` → `exp.v1.json`).
- Callers must not treat an ID as a full filename or pass a file extension as a separate argument.
- Allowed ID shape: starts with alphanumeric; then `[A-Za-z0-9._-]`; max length 128.
- Rejected: path separators (`/` `\`), `..`, absolute paths, NUL, empty.
- Resolution: `resolve(storeDir, id + ".json")` must stay inside `storeDir`.

## Validation

- **Before write:** `validateExperimentRecord` must pass; otherwise the store returns `validation_failed` with issues and writes nothing.
- **After read:** parse JSON, then re-validate; invalid JSON → `parse_failed`; schema failure → `validation_failed` (not returned as a valid record).
- The store does not silently normalise evidence levels, `UNKNOWN` / independence values, provider lists, or observations.

## Atomic write

1. Write full JSON to a temp file under the same store directory.
2. `rename` onto the target path.
3. On failure, best-effort delete the temp file.

Create-only: if the target file already exists, save returns `already_exists` and leaves the existing record unchanged. Replacement / overwrite is not supported in Batch 2.1.

## Local-only status

No UI, HTTP API, Neon schema, live AI, or field-validation claims. Synthetic fixtures in tests are labelled as such and are not represented as real sites or operational evidence. Batch 2.2 adds a local CLI (`phase-7-experiment-cli.md`) on top of this store.

## Explicit exclusions

- UI surfaces / HTTP APIs
- Neon / cloud persistence
- Live AI or experiment runners
- Record replacement / overwrite
- Changes to A4 validator or Model v0.4 scoring
