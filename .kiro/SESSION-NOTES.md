# Session notes

## Files changed

### .kiro/specs/night-round/requirements.md
Added EARS-NB-29: when a slip contains a carriage-return character (U+000D) the system shall strip it before judging or storing the text. The gap identified is that `cleanSlip` already stripped VT (U+000B) and FF (U+000C) but left CR (U+000D) in place, so Windows line-endings in pasted text would have survived into stored pegs.

### .kiro/specs/night-round/design.md
Added a design note for EARS-NB-29 explaining that CR is not an exempt C0 character (only tab U+0009 and LF U+000A are exempt) and is therefore stripped by the slip sanitiser.

### .kiro/specs/night-round/tasks.md
Added and immediately marked done: "Strip carriage return (U+000D) from slips so Windows line-endings do not reach stored pegs (EARS-NB-29)".

### src/domain/exchange.ts
Extended the character-class in `cleanSlip` from `\u000B\u000C` to the range `\u000B-\u000D`, which adds U+000D (CR) to the stripped set while keeping U+0009 (tab) and U+000A (LF) exempt.

### src/domain/exchange.test.ts
Added `it("EARS-NB-29 strips carriage return from a slip", ...)` with two cases: a CRLF sequence (CR removed, LF kept) and a bare CR mid-string.

### .kiro/steering/testing-conventions.md
New file. Documents the CI pipeline (`npm run ci` and its five steps), the Vitest test layout, and the EARS id naming rule (ids from requirements must appear verbatim in domain test names, enforced by `scripts/verify-ears.mjs`). All facts were verified in the repo before writing.

### .kiro/hooks/typecheck-after-domain-write.json
New file. A `PostToolUse` hook that runs `npm run typecheck` after the agent writes any file matching `src/domain/.*\.ts$`. Format matches the `v1` hook schema used by all other hooks in `.kiro/hooks/`. Validated by `scripts/check-kiro-layout.mjs`.

## CI result
`npm run ci` passed: 7 test files, 38 tests (up from 36 before this session), lint clean, typecheck clean, all hooks passed, build succeeded.

---

## Session 2B

### Hook bug fix

**Problem.** `.kiro/hooks/typecheck-after-domain-write.json` and the matching inline hook in `.kiro/agents/exchange-clerk.json` both had `"trigger": "PostToolUse"` with `"matcher": "src/domain/.*\\.ts$"`. Per the Kiro hook docs, `PostToolUse` matchers select tools by name or a regex against the tool ID, not against file paths. A file-path regex belongs on `PostFileSave` (or `PostFileCreate`).

**Fix.** Changed `"trigger"` from `"PostToolUse"` to `"PostFileSave"` in both files. Description updated to reflect the corrected semantics.

**Guard added.** `scripts/check-kiro-layout.mjs` now rejects any `PostToolUse` hook whose `matcher` contains `/`, `\\`, or a known file-extension escape (`\.ts`, `\.js`, `\.mjs`, `\.json`). The check produces a descriptive error message pointing to `PostFileSave` or `PostFileCreate` as the right trigger for file events.

### MCP tool calls

**`list_residents`** (no arguments)

Returned all six Harrow House residents with their jack IDs, cadences, policies, and `listenIn` flags. Confirmed that only `nell-keene` has `listenIn: true`, matching the reducer's `effectiveListen` logic.

**`judge_call`** (`residentId: "ruth-cade"`, `charge: 90`, `cycles: 2`, `rehearsal: false`)

Returned `{"residentId":"ruth-cade","policy":"full-charge","judgment":"no-answer"}`. Confirms the MCP server agrees with the reducer: `full-charge` requires charge ≥ 95, so charge 90 at two cycles is still `no-answer`.

Also called with `charge: 94, cycles: 2` (returned `no-answer`) to probe the boundary just below 95.

**`validate_pegs`** (six pegs covering all six residents with outcomes `answered`, `no-answer`, `door`, `skipped`)

Returned `{"ok":true,"problems":[]}`. Confirmed `door` is a valid outcome string.

Also called with `[{outcome:"door",...},{outcome:"bogus-outcome",...}]`. Returned `{"ok":false,"problems":["1: unknown outcome"]}`. Confirmed the MCP validator catches unknown outcomes and that `door` is accepted (index 0 had no problem, index 1 did).

**Spec gap identified from tool calls:** The `door` outcome was confirmed as valid by both `validate_pegs` and the type system, but EARS-NB-12's existing test only exercised `answered` (via `hangup`) and `skipped` (via `close-book`). The `door` action itself — the only way to produce a `door` peg — had no dedicated test.

### New requirements

**EARS-NB-30** — WHEN a resident comes to the door after a no-answer, THE SYSTEM SHALL record the peg as `door` AND THE SYSTEM SHALL leave that window lit.

**EARS-NB-31** — WHEN the operator types a draft longer than 1000 characters, THE SYSTEM SHALL keep only the first 1000 characters in the draft field.

### Files changed

| File | Change |
|---|---|
| `.kiro/hooks/typecheck-after-domain-write.json` | `PostToolUse` → `PostFileSave` |
| `.kiro/agents/exchange-clerk.json` | Inline hook: `PostToolUse` → `PostFileSave` |
| `scripts/check-kiro-layout.mjs` | Added check: reject `PostToolUse` with file-path matcher |
| `.kiro/specs/night-round/requirements.md` | Added EARS-NB-30 and EARS-NB-31 |
| `.kiro/specs/night-round/design.md` | Added design notes for EARS-NB-30 and EARS-NB-31 |
| `.kiro/specs/night-round/tasks.md` | Added and marked done: EARS-NB-30 and EARS-NB-31 tasks |
| `src/domain/exchange.test.ts` | Added `EARS-NB-30` (door peg, window lit) and `EARS-NB-31` (draft clamped to 1000) tests |
| `src/domain/exchange.pbt.test.ts` | Added fast-check property for EARS-NB-31 (draft ≤ 1000 for any input string) |

### CI result

`npm run ci` passed: 7 test files, 41 tests (up from 38 before this session), lint clean, typecheck clean, all hooks passed, build succeeded.

### What could not be verified

The `PostFileSave` trigger behaviour at runtime was not exercised because there is no active Kiro session. The fix is structural (correct trigger name per the documented schema); runtime confirmation requires the Kiro IDE or CLI to execute the hook on a real file save.

### Task A1: Custom agent JSON format

**What I determined.** The Kiro CLI 3.8.0 agent format is a JSON file placed in `.kiro/agents/`.  The documented schema (confirmed from `~/.kiro/agents/agent_config.json.example` and round-tripped through `kiro-cli agent validate --path`) requires `name` (string) at the top level and permits `description`, `prompt`, `tools` (array), `includeMcpJson` (bool), `resources` (array of `file://` or `skill://` URIs), `hooks` (array of hook-definition objects), `mcpServers`, `toolAliases`, `allowedTools`, `toolsSettings`, and `model`.

**What was wrong.** `.kiro/agents/exchange-clerk.md` is a YAML-front-matter Markdown profile. The CLI validator rejects it (`invalid number at line 1 column 2`). `kiro-cli agent list` did not show it because it only discovers `.json` files in the workspace agents directory.

**What I did.** Created `.kiro/agents/exchange-clerk.json` with:
- `name`: `exchange-clerk`, `description`, `prompt` (body of the `.md` file)
- `tools`: `["read","write","shell","@night-board/list_residents","@night-board/judge_call","@night-board/validate_pegs"]`
- `includeMcpJson: true` (picks up `.kiro/settings/mcp.json` which defines the `night-board` server)
- `resources`: the six spec/steering files using `file://` URIs
- `hooks`: three inline hooks — `PostToolUse` typecheck on domain files, `Stop` EARS verification, `SessionStart` rules reminder

`kiro-cli agent validate --path .kiro/agents/exchange-clerk.json` returns exit 0. `kiro-cli agent list` now shows `exchange-clerk` under `Workspace`.

**Status of `exchange-clerk.md`.** The `.md` file is NOT a valid Kiro CLI agent config and cannot be discovered or used by the CLI. However, `scripts/check-kiro-layout.mjs` explicitly validates it (checks `name: exchange-clerk` and `includeMcpJson: true` in the front matter), so it cannot be deleted without updating that script. The `.md` serves as the layout-check anchor; the `.json` is the operative agent. If a future session removes the layout-check reference to the `.md`, the `.md` becomes entirely redundant and can be deleted.

### Task A2: Hook file audit

**Schema source.** The documented format for `.kiro/hooks/*.json` (confirmed via the kiro_help agent and the Kiro CLI introspect capability):
- Top-level: `{ "version": "v1", "hooks": [...] }`
- Each hook: `name` (required), `trigger` (required, PascalCase), `action` (required: `{"type":"command","command":"..."}` or `{"type":"agent","prompt":"..."}`), plus optional `matcher`, `description`, `enabled`, `timeout`.

**Important clarification.** `kiro-cli agent validate --path <hook-file>` reports "missing field `name`" for every standalone hook file. This is a category mismatch: that command validates agent configs, not standalone hook files. The CLI has no `kiro-cli hook validate` subcommand. The error is spurious and can be ignored for hook files.

**Audit result — all six files conform:**

| File | Trigger | Action | Issues |
|---|---|---|---|
| `check-cadence-on-save.json` | `PostFileSave` | command | None |
| `guard-secret-writes.json` | `PreToolUse` | command | None |
| `session-exchange-rules.json` | `SessionStart` | agent | None |
| `test-after-spec-task.json` | `PostTaskExec` | command | None |
| `typecheck-after-domain-write.json` | `PostToolUse` | command | None |
| `verify-ears-on-stop.json` | `Stop` | command | None |

No hook files were changed.

**`check-kiro-layout.mjs` and `run-hooks.mjs`.** Both scripts were already consistent with the documented schema; no changes were needed. The trigger allowlist in `check-kiro-layout.mjs` is a subset of the full documented set but covers all triggers actually used in this repo. The `run-hooks.mjs` correctly skips agent-type hooks (no Kiro session in CI).

### Task A3: CI

`npm run ci` passed before and after these changes: 7 test files, 38 tests, lint clean, typecheck clean, all hooks passed, build succeeded. No test files, scripts, or spec files were modified.

### What could not be verified with confidence

- The `hooks` array inside an agent JSON is loaded by the Kiro CLI runtime at session start. Because this is a non-interactive environment with no active Kiro session, the hooks embedded in `exchange-clerk.json` were not exercised at runtime — only their JSON structure was validated.
- `kiro-cli agent validate` accepts the `hooks` array with the same `name`/`trigger`/`action` structure used in standalone files; aliases like `agentSpawn` and `postToolUse` (camelCase) are also accepted. The documentation says inline agent hooks support camelCase aliases; PascalCase was used here for consistency with the standalone files.
- There is no documented `kiro-cli hook validate` command in CLI 3.8.0. If a future CLI version adds one, re-run it against `.kiro/hooks/*.json`.
