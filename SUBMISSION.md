# Devpost submission draft

Hackathon: Kiroween 2026 — https://kiroween.devpost.com/

Do not paste a prize, a video view count, a deploy URL, or a Kiro session that is not in this file. Empty fields below are empty because the artifact does not exist yet.

## Project name

Night Board

## Elevator pitch

A manual switchboard for a building's night round: wind the magneto, ring each apartment, and a missed answer leaves a dark window and a peg.

## Category

Resurrection

The dead technology is the manual magneto exchange: crank, jack, shutter, one cord, and the party line. It is aimed at the job telephone reassurance still has, which is noticing that someone did not lift.

## Bonus prizes

Leave these unchecked. The evidence they require was not created.

| Bonus | Submit? | Why |
| --- | --- | --- |
| Best Startup Project | No | No startup, no founder LinkedIn, no startup site. |
| Best Student Project | No | No student enrollment details. |
| Best Ghost of Kiroween Past | No | 2025 registration was not confirmed against Devpost records. |
| Best Kiro Crew App | No | No Kiro Crew app and no second GitHub repo. |
| Bonus Blog Prize | No | No public blog post. |
| Social Blitz Prize | No | No social post. The hashtag, if you post later, must be the first text: `#KiroweenHackathon26`. |
| Best Demo | Considered automatically | No extra field. The video still has to be public and under three minutes. |

An eligible project can win one overall prize or one category prize, plus any number of bonus prizes. This draft asks only for Resurrection.

## Built with

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Vitest, fast-check, Zod, Node.js, Model Context Protocol.

## Try it out

- Working app URL: **not deployed in this session.** Run `npm run dev` and open http://127.0.0.1:4317 . Put a public HTTPS URL on the form only after you deploy this repo. Do not invent one.
- Login: none. If the form has a private testing-instructions box, write: "No account. Dress rehearsal is on. Start the night round. Ada answers. Marcus does not. Seat Nell's cord and pin the slip."

## Public code

- GitHub URL: **not published from this environment.** The rules require a public GitHub repository (not GitLab or Bitbucket) with all source, assets, and run steps, an OSI license GitHub can show in About, and `.kiro/` at the repo root.
- License file: `LICENSE`, Apache License 2.0, Copyright 2026 LevelUpWorldHub.
- `.gitignore` does not ignore `.kiro`.

## Text description

### Inspiration

A night round is a person ringing down a list. Manual switchboards made the result physical: the shutter dropped when someone lifted, and it stayed up when they did not. Party lines were one shared wire, so a neighbor could come on after a miss. Telephone reassurance is the same job with a handset. The interface that made silence obvious is what died.

### What it does

Night Board is Harrow House at 11:58. Six residents, six cadences, one cord.

- Wind the magneto. Below the mark, the crank does not ring.
- The night round picks the next jack. You cannot skip ahead.
- Ada Voss answers on the first cadence. The shutter drops.
- Marcus Pell, in the dress rehearsal, does not lift. Apartment 3C goes dark.
- Nell Keene's lamp lights. Seat her cord and she reports that his kitchen went dark and the dog is still inside.
- Pin a slip. The peg keeps the miss, her line, and your note.
- Ivo waits for a second cadence. Ruth lifts only when the needle is in the brass. June's cadence is long because she is hard of hearing.
- Ordinary night makes Marcus answer and keeps Nell on her own jack.
- The peg book is saved in the browser. A corrupt save opens a fresh desk and shows an error.
- Captions stay on screen with sound off. The sheet prints.

Nobody is actually called. The house is a simulator so a judge can finish a round with no account and no phone network.

### How I built it

The desk is a pure reducer with EARS requirements in `.kiro/specs/night-round`. React renders that state. Tones are oscillators, not samples. The MCP server in `mcp/server.ts` calls the same answer policy as the desk. Hook commands check cadences, requirement coverage, and secret writes. Details of what did and did not run inside Kiro are in the next section.

### Challenges

One cord, and a party line that must not pretend the missed person answered. The peg for Marcus stays "no answer" even after Nell speaks. Charge, policies, and slips had to survive random action sequences, which is what the fast-check tests hammer.

### Accomplishments

A round you can finish with a keyboard. A dark window that means one thing. A slip short enough to be a real note. Tests for every requirement id in the spec.

### What's next

The cut list in `BRIEF.md`: real calls, more than one building, a second cord. Not in this submission.

### Images

Capture, in order: the quiet desk at 11:58, Ada connected with the shutter down, Marcus's dark window with Nell's lamp, the peg with the slip. No mockups of features that are not in the build.

## Demo video

- Length: follow `DEMO_SCRIPT.md`, 2:35, hard stop at 3:00. Judges do not have to watch past three minutes.
- Show the project working in a desktop browser, which is the device it was built for.
- Public YouTube URL: **not recorded yet.** Leave the field blank until the upload is public.
- No copyrighted music, no third-party trademarks, no stock footage you do not have rights to.

## How Kiro was used

This section is only what happened.

The project was built in Cursor by an agent, in the Kiroween submission window, using Kiro's published project layout. Kiro IDE, Kiro CLI, Kiro Web, and Kiro Crew were **not** available as a logged-in session. Kiro CLI's own docs require an AWS Builder ID browser login before `kiro-cli` will chat. That login was not completed here. No transcript, credit balance, or Kiro-generated diff is claimed.

What is in the repo, and what was actually run:

### Spec-driven development

`.kiro/specs/night-round/` has `requirements.md` (EARS ids `EARS-NB-01` through `EARS-NB-26`), `design.md`, and `tasks.md`. The reducer and the domain tests were written against those ids. `scripts/verify-ears.mjs` fails if a requirement id has no domain test. That script is the Stop hook, and `npm run hooks` runs it.

Compared with an unstructured pass, the spec fixed the party-line rule before the UI existed: a neighbor can speak, and the missed resident's peg stays a miss. That rule is `EARS-NB-22`, with a test, not a caption invented in the component.

### Agent hooks

`.kiro/hooks/` uses the v1 schema and PascalCase triggers documented at https://kiro.dev/docs/hooks/.

- `PostFileSave` runs `scripts/check-cadence.ts` on domain files.
- `Stop` runs the EARS coverage check.
- `PreToolUse` runs `scripts/guard-writes.mjs`, which exits 2 for `.env` paths and private-key bodies. A test covers both the allow and the block. Exit 2 is the documented block code.
- `PostTaskExec` is `npm test`. The local runner skips it unless `--all`, so the hook check does not recurse.
- `SessionStart` is an agent prompt. It is valid JSON. It was not injected into a Kiro conversation, because there was no Kiro session.

`scripts/run-hooks.mjs` is the local stand-in that feeds JSON on stdin and checks the exit code. It prints `skip agent hook` for the session prompt. That line is intentional. Before the hooks, it runs `scripts/check-kiro-layout.mjs`, which rejects a hook file that is not schema v1, a steering file whose front matter is not one of `always`, `fileMatch`, `manual`, or `auto`, an exchange-clerk profile missing `includeMcpJson: true`, or an MCP config that does not launch `mcp/server.ts`. That check is also a Vitest.

### Steering

`.kiro/steering/` has `product.md`, `tech.md`, and `structure.md` with `inclusion: always`, plus `exchange-invariants.md` and `desk-accessibility.md` with `inclusion: fileMatch` and `fileMatchPattern`, which is the front matter documented at https://kiro.dev/docs/steering/. The reducer and the components follow those files: one cord, simulated residents, captions as text, contrast pairs tested from `src/theme/tokens.ts`.

### MCP

`.kiro/settings/mcp.json` points at `npx --no-install tsx mcp/server.ts`. The server implements initialize, tools/list, and tools/call for `list_residents`, `judge_call`, and `validate_pegs`. `judge_call` uses `judgeCall` and `effectivePolicy` from the desk. `mcp/server.test.ts` calls the handler and speaks Content-Length framing to a spawned process. Kiro itself did not connect to the server.

### Custom agents

`.kiro/agents/exchange-clerk.md` is a Markdown profile in the shape documented at https://kiro.dev/docs/custom-agents/: `tools`, `includeMcpJson: true`, `includePowers: false`, resources, and a prompt body. It was not selected in Kiro IDE, CLI, or Web.

### Property-based testing

`src/domain/exchange.pbt.test.ts` uses fast-check. Random action sequences must keep charge inside 0–100, must not throw, must keep a connected speaker inside the house, and must cap history at 80. Those are `EARS-NB-21`, `EARS-NB-23`, and `EARS-NB-24`. Vitest ran them. A Kiro PBT power did not.

### Kiro powers

None. No power was installed, including no third-party power.

### Surfaces

IDE, CLI, Web, and Crew were not compared in use, because none of them ran. The files are in the project-scope paths those surfaces document (`.kiro/specs`, `.kiro/hooks`, `.kiro/steering`, `.kiro/settings/mcp.json`, `.kiro/agents`).

## Testing instructions for judges

1. `npm ci`
2. `npm run dev`
3. Open the printed local URL.
4. Start the night round. Wind until the meter is willing to ring. Release.
5. Hang up on Ada. Ring Marcus. Seat Nell. Pin a slip.
6. Optional: `npm test` and `npm run hooks`.

No credentials.

## Eligibility notes copied from the rules

- One project, built after 30 October 2026. Nothing here is a 2025 Kiroween project.
- Team size if you add people: 3 maximum. This draft is a single entrant, LevelUpWorld.
- The form and the video need to be in English. They are.
- The project has to keep running as shown until judging ends (16 December 2026 through 29 January 2027).
- Excluded residences listed on the overview on 20 November 2026: Argentina, Belarus, Brazil, Crimea, Cuba, Donetsk People's Republic, Iran, Italy, Korea (DPRK), Luhansk People's Republic, Philippines, Quebec, Russia, Syria, United Arab Emirates. This draft does not guess eligibility.
