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

- Working app URL: https://night-board-kiroween.vercel.app (public, no login; HTTP 200 checked 1 December 2026). Local fallback: `npm ci && npm run dev`, then http://127.0.0.1:4317 .
- Login: none. If the form has a private testing-instructions box, write: "No account. Dress rehearsal is on. Start the night round. Ada answers. Marcus does not. Seat Nell's cord and pin the slip."

## Public code

- GitHub URL: https://github.com/LevelUpWorldHub/night-board (public, Apache-2.0 detected by GitHub, `/.kiro` at the root).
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

- Length: 2:32, under the three-minute limit. Public on YouTube.
- Show the project working in a desktop browser, which is the device it was built for.
- Public YouTube URL: https://www.youtube.com/watch?v=1kKznln-qYc
- No copyrighted music, no third-party trademarks, no stock footage you do not have rights to.

## How Kiro was used

This section is only what happened. Updated 1 December 2026.

**Built in Cursor, not Kiro.** The app, the first `.kiro/` files (spec EARS-NB-01..28, five hooks, steering, MCP config, agent profile), the MCP server, and the tests through commit `bfe51c1` were written by a Cursor agent between 13 and 20 November 2026 in Kiro's documented project layout. Git history shows those commits as "Cursor Agent". No Kiro session produced them. The earlier statement that nothing in the repo had run in Kiro stays true for that code.

**Real Kiro CLI sessions on 1 December 2026** (Kiro CLI 3.6.2, AWS Builder ID login, run non-interactively; full transcripts are kept outside the repo in the maintainer's ops folder, and `.kiro/SESSION-NOTES.md` lists the files changed):

- *Session 1 (PR #1):* Kiro read the spec and code, found that carriage return survived slip cleaning, added EARS-NB-29 with a design note and task, fixed `cleanSlip`, added the test, wrote `.kiro/steering/testing-conventions.md`, and added a typecheck hook.
- *Session 2A:* Kiro found that `kiro-cli agent list` did not discover the Markdown agent profile, and created `.kiro/agents/exchange-clerk.json`, which `kiro-cli agent validate` accepts and `kiro-cli agent list` shows. It audited the hook files against the documented v1 schema and changed none of the five originals.
- *Session 2B (run as the `exchange-clerk` agent):* Kiro called the project MCP server's `list_residents`, `judge_call`, and `validate_pegs`, and used the results to pick a gap. It found that the typecheck hook used a `PostToolUse` trigger with a file-path matcher, which the docs reserve for tool IDs, and moved it to `PostFileSave`. It added a layout check that rejects that mistake. It added EARS-NB-30 (door outcome) and EARS-NB-31 (draft clamp) as spec entries with tests, including one fast-check property. Those two are coverage of behavior that already existed, not new features.

What each feature really is:

- **Spec-driven development:** `.kiro/specs/night-round/` (requirements, design, tasks). Cursor wrote 01-28. Kiro CLI added 29-31.
- **Hooks:** `.kiro/hooks/*.json` in the v1 schema. `scripts/run-hooks.mjs` is a local stand-in that runs the command hooks and checks exit codes. Hooks have not been shown firing inside an interactive Kiro session.
- **Steering:** `.kiro/steering/` has product, tech, structure, exchange-invariants, desk-accessibility (Cursor) and testing-conventions (Kiro).
- **MCP:** `.kiro/settings/mcp.json` launches `mcp/server.ts`. Kiro CLI lists it and called its tools in Session 2B.
- **Custom agent:** `.kiro/agents/exchange-clerk.json` (valid for the CLI) was created by Kiro and used for Session 2B. The older `.md` profile is not a CLI config and is kept only because the layout check reads it.
- **Property-based testing:** fast-check tests in `src/domain/exchange.pbt.test.ts`. Run by Vitest, not by a Kiro PBT power.
- **Powers, Kiro IDE, Web, Crew:** not used.

The depth of Kiro use is limited. Most of the build predates the Kiro sessions.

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
