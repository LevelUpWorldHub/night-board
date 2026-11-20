# Night round design

The desk is a pure reducer in `src/domain/exchange.ts`. React, Web Audio, localStorage, and the clock stay outside it. The mouthpiece caption is derived from the same state, so a muted demo still reads.

Charge is 0–100. A release below 70 does not ring. 95 is full brass. One cord. A night round locks the next jack. Policies are prompt, second-cycle, full-charge, and never. In the dress rehearsal Marcus never lifts and Nell may listen in. Ordinary night makes Marcus prompt and keeps Nell on her own jack.

A party line does not rewrite the miss. The peg for the dark window stays `no-answer` and stores the neighbor's line beside it. Pinning a slip while her lamp is still lit is refused, so the miss cannot close before she is seated.

The peg book is versioned JSON in `localStorage`. A refresh drops an in-progress crank or ring and resumes the open round at the same index, idle. Corrupt JSON opens a fresh desk and shows an error. Zod bounds the arrays so a hostile book cannot ask the parser for an unbounded collection.

The MCP server calls `judgeCall` and `effectivePolicy`. It does not own a second copy of the rules.
