---
inclusion: always
---

# Testing and verification conventions

## CI pipeline

`npm run ci` runs five steps in sequence: `lint`, `typecheck`, `test`, `hooks`, and `build`. All five must pass before a change is considered complete. The command is defined in `package.json` and is the single gate used in this repo.

## Test runner

Tests use Vitest (`vitest run`). Test files live under `src/` alongside the code they cover, with the `.test.ts` suffix. Property-based tests use fast-check and carry the `.pbt.test.ts` suffix.

## EARS id naming

Every requirement in `.kiro/specs/night-round/requirements.md` carries an `EARS-NB-NN` identifier. Each id must appear verbatim in at least one test name inside `src/domain/`. The script `scripts/verify-ears.mjs` reads all `EARS-NB-` ids from the requirements file and fails if any id has no matching string in the domain test files. That script runs as the `hooks` step in `npm run ci`.

New requirements get the next free integer (the highest existing id plus one). The matching test `it(...)` description must start with or contain the full id, for example `it("EARS-NB-29 strips carriage return from a slip", ...)`.

## Domain tests

`src/domain/exchange.test.ts` covers the reducer and `cleanSlip` directly. `src/domain/exchange.pbt.test.ts` covers charge bounds and sequence safety with fast-check properties. `src/domain/storage.test.ts` covers serialisation round-trips and soft failure on corrupt JSON. `src/domain/cadence.test.ts` covers cadence timing arithmetic.

The domain reducer (`src/domain/exchange.ts`) has no React imports. Tests for it import only from `src/domain/`.
