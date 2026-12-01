# Night round design

The desk is a pure reducer in `src/domain/exchange.ts`. React, Web Audio, localStorage, and the clock stay outside it. The mouthpiece caption is derived from the same state, so a muted demo still reads.

Charge is 0–100. A release below 70 does not ring. 95 is full brass. One cord. A night round locks the next jack. Policies are prompt, second-cycle, full-charge, and never. In the dress rehearsal Marcus never lifts and Nell may listen in. Ordinary night makes Marcus prompt and keeps Nell on her own jack.

A party line does not rewrite the miss. The peg for the dark window stays `no-answer` and stores the neighbor's line beside it. Pinning a slip while her lamp is still lit is refused, so the miss cannot close before she is seated.

Slip sanitisation strips C0 controls except tab (U+0009) and line feed (U+000A). Carriage return (U+000D) is not an exempt character: it is stripped alongside the other C0 range so that Windows line-endings in pasted text do not reach stored pegs (EARS-NB-29).

The `door` outcome is one of four peg outcomes (`answered`, `no-answer`, `door`, `skipped`). It is produced when the operator presses the door button after a missed ring — meaning the resident appeared at the door instead of lifting the handset. `door` does not darken the window; only `no-answer` does (EARS-NB-30). The existing `windowLit` function already returns `peg.outcome !== "no-answer"` for history pegs, which covers `door` and `skipped` correctly.

The draft field holds the operator's note-in-progress. It is clamped to 1000 characters in the reducer before any other processing, so the slip sanitiser and the 280-character limit always see at most 1000 characters of raw input (EARS-NB-31). This bound is a defence against an unbounded string reaching the sanitiser or storage.

The peg book is versioned JSON in `localStorage`. A refresh restores an open no-answer or connected call, including the held line, and drops a half-wound crank or a ring that had not finished. Corrupt JSON opens a fresh desk and shows an error. Zod bounds the arrays so a hostile book cannot ask the parser for an unbounded collection.

The MCP server calls `judgeCall` and `effectivePolicy`. It does not own a second copy of the rules.
