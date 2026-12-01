# Judge notes

Criteria are the five Stage Two criteria from the Kiroween 2026 rules, each scored 1–10. Stage One (Halloween theme and Kiro use) is pass/fail and is not one of these scores. Scores are what a judge could defend from the repo as it stood at the end of that round. They are not a claim that a Kiro session ran, that a video was uploaded, or that a public URL exists.

## Round 1 — correctness

Verified with Vitest (33 tests), `npm run hooks`, `tsc`, eslint, `npm run build`, and a headless Chrome pass of the dress rehearsal on http://127.0.0.1:4317.

The Chrome pass showed Ada's line ("I'm in. The kettle is on."), Marcus's miss with 3C dark and Nell's lamp lit, the slip button disabled until her cord was seated, her party line, and a peg stamped No answer that kept both her line and the slip. Mobile width did not overflow. No page errors. CSP, `nosniff`, and `DENY` framing were on the response.

| Criterion | Score |
| --- | --- |
| Potential Impact | 6.5 |
| Technological Implementation | 6.0 |
| Design | 7.0 |
| Innovation/Idea | 7.5 |
| Presentation | 5.5 |

Top gaps:

- Technological Implementation cannot go to the top of the scale in this environment. The `.kiro` files match the published v1 hook schema, steering front matter, and custom-agent fields, and the command hooks and MCP server were executed here. Kiro IDE, CLI, Web, and Crew were not logged in, so there is no Kiro transcript to show.
- Presentation has no public YouTube video. The in-app moment also ends too soon: after the slip is pinned the mouthpiece says the board is quiet and the cord jumps to Ivo.
- Design: the party-line sentence sits on the same line as Marcus's name, and **Start the night round** sinks into the oak panel.
- Impact: the house is a simulator. That is honest, and it is also why a building captain cannot use it on a real round yet.

## Round 2 — Kiro depth

`scripts/check-kiro-layout.mjs` now fails the hook runner and Vitest when a hook file leaves the v1 schema, a steering file drops the documented inclusion front matter, the exchange-clerk profile loses `includeMcpJson`, or `mcp.json` stops launching `mcp/server.ts`. That is a check on the files. It is not a Kiro session.

| Criterion | Score |
| --- | --- |
| Potential Impact | 6.5 |
| Technological Implementation | 6.5 |
| Design | 7.0 |
| Innovation/Idea | 7.5 |
| Presentation | 5.5 |

Top gaps: unchanged from round 1, except the schema can no longer drift silently. Technological Implementation stays capped while Kiro itself has not executed the files.

## Round 3 — design

The peg detail is its own line under the name, so Nell's report no longer collides with "Marcus Pell · 3C". The shutter is a larger drop. The slip placeholder is no longer a copy of the demo sentence. **Start the night round** uses the brass key. Checked again in Chrome: 3C stays dark, Nell's lamp still lights on the miss, and the pinned slip wraps on the sheet. Placeholder contrast is in the WCAG pair list.

| Criterion | Score |
| --- | --- |
| Potential Impact | 6.5 |
| Technological Implementation | 6.5 |
| Design | 8.0 |
| Innovation/Idea | 7.5 |
| Presentation | 5.5 |

Top gaps: the mouthpiece still goes quiet the moment the slip is pinned, so the wow leaves the headline. No public video. Kiro has still not executed the project.

## Round 4 — demo moment

Pinning the slip no longer replaces Nell's line with "The board is quiet." The mouthpiece keeps the spoken line until the next wind. Chrome confirmed the kitchen-and-dog line is still the headline after the peg is stamped. Her window stays lamped while she is on the cord. `EARS-NB-26` covers the hold.

| Criterion | Score |
| --- | --- |
| Potential Impact | 6.5 |
| Technological Implementation | 6.5 |
| Design | 8.2 |
| Innovation/Idea | 7.5 |
| Presentation | 6.5 |

Top gaps: there is still no public YouTube video, so Presentation cannot be scored as if a judge had watched one. A reload drops an open call that has not been pegged yet. Kiro has still not executed the project.

## Round 5 — robustness

An open miss or a connected call now survives a reload, including who is on the cord. A half-wound crank or an unfinished ring still resumes idle, so a refresh cannot replay a cadence by itself. `EARS-NB-27` covers that. 36 tests passed.

| Criterion | Score |
| --- | --- |
| Potential Impact | 7.0 |
| Technological Implementation | 6.5 |
| Design | 8.2 |
| Innovation/Idea | 7.5 |
| Presentation | 6.5 |

Top gaps: still no Kiro execution and no public video. A peg note can still contain bidirectional control characters, which can spoof the sheet.

## Round 6 — adversarial

A right-to-left override in a slip was stored and would have painted the peg backwards. Those marks are stripped (`EARS-NB-28`). A peg book with 81 history rows is rejected instead of loaded. The reducer still accepts the random action sequences in the property tests.

| Criterion | Score |
| --- | --- |
| Potential Impact | 7.2 |
| Technological Implementation | 6.5 |
| Design | 8.2 |
| Innovation/Idea | 7.5 |
| Presentation | 6.5 |

Top gaps: unchanged at the top. No Kiro session. No public video. The remaining product limits are the ones in the cut list (no real calls, one building, one cord).

## Round 7 — accessibility

The slip's character count is now the textarea's description. Captions, the keyboard crank, the contrast pairs, and the reduced-motion rules were already in place. None of the five criteria moved.

| Criterion | Score |
| --- | --- |
| Potential Impact | 7.2 |
| Technological Implementation | 6.5 |
| Design | 8.2 |
| Innovation/Idea | 7.5 |
| Presentation | 6.5 |

Top gaps: same as round 6.

## Round 8 — docs

Removed the unused scaffold icons. README now records that `npm audit` was clean on 20 November 2026. No criterion score changed. This is the second round in a row without a gain, so the loop stops. Twelve rounds were not required. 9.5 on every criterion is not an honest claim: Technological Implementation stays at 6.5 because Kiro never executed the files, and Presentation stays at 6.5 because there is no public YouTube video.

| Criterion | Score |
| --- | --- |
| Potential Impact | 7.2 |
| Technological Implementation | 6.5 |
| Design | 8.2 |
| Innovation/Idea | 7.5 |
| Presentation | 6.5 |

## Stop rule

Stopped after rounds 7 and 8 left every score unchanged. Do not invent a Kiro transcript or a video URL to push those two criteria higher.

## Round 9 — status correction, 1 December 2026

Earlier rounds said Kiro had not executed the project, there was no public video, and no deploy. That is now partly out of date:

- Deployed and public: https://night-board-kiroween.vercel.app (Vercel Authentication switched off for this project, HTTP 200).
- Public YouTube demo: https://www.youtube.com/watch?v=1kKznln-qYc (2:32). Its title and description still say "Haunted Switchboard Mystery" and "built spec-first with Kiro" and need editing in YouTube Studio; the narration also says "spec-driven from the first commit", which overstates the Kiro use.
- Kiro CLI 3.6.2 ran three real sessions on 1 December (see `SUBMISSION.md`). They added EARS-NB-29..31, a valid CLI custom agent, steering, a hook-trigger fix and tests, and called the MCP tools. The app itself and the original `.kiro/` files were still written by a Cursor agent.

Scores are not re-assigned here. Technological Implementation still rests mostly on pre-Kiro work, and Presentation depends on a video whose framing needs correcting. The Stage One rule says insufficient Kiro use can disqualify.
