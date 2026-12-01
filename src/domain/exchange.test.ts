import { describe, expect, it } from "vitest";
import { cadenceKey } from "./cadence";
import { caption } from "./caption";
import { CHARGE_FULL, CHARGE_TO_RING, cleanSlip, createDesk, judgeCall, reduce, windowLit } from "./exchange";
import { HOUSE } from "./house";
import type { Desk } from "./types";

function wind(desk: Desk, charge: number, now = 1): Desk {
  let next = desk;
  for (let guard = 0; guard < 8; guard += 1) {
    const have = next.phase.kind === "cranking" ? next.phase.charge : 0;
    if (have >= charge) break;
    next = reduce(next, { type: "crank", delta: Math.min(40, charge - have) }, now);
  }
  return reduce(next, { type: "release" }, now);
}

function ringOut(desk: Desk, now = 1): Desk {
  let next = desk;
  for (let guard = 0; next.phase.kind === "ringing" && guard < 4; guard += 1) {
    next = reduce(next, { type: "cycle" }, now);
  }
  return next;
}

describe("exchange", () => {
  it("EARS-NB-01 does not ring below the magneto mark", () => {
    const desk = wind(createDesk(), CHARGE_TO_RING - 1);
    expect(desk.phase.kind).toBe("idle");
    expect(desk.notice).toMatch(/wind it further/i);
    expect(desk.history).toHaveLength(0);
  });

  it("EARS-NB-02 does not ring without a jack", () => {
    const desk = wind({ ...createDesk(), selectedId: null }, 80);
    expect(desk.phase.kind).toBe("idle");
    expect(desk.notice).toMatch(/jack/i);
  });

  it("EARS-NB-03 a prompt resident answers on the first cadence", () => {
    const desk = ringOut(wind(reduce(createDesk(), { type: "start-round" }), 80));
    expect(desk.phase).toMatchObject({ kind: "connected", residentId: "ada-voss", party: false });
    if (desk.phase.kind === "connected") expect(caption(desk)).toMatch(/kettle is on/);
  });

  it("EARS-NB-04 a second-cycle resident waits through the first cadence", () => {
    expect(judgeCall("second-cycle", 80, 1)).toBe("keep-ringing");
    expect(judgeCall("second-cycle", 80, 2)).toBe("answer");
  });

  it("EARS-NB-05 a full-charge resident answers only in the brass", () => {
    expect(judgeCall("full-charge", CHARGE_FULL - 1, 2)).toBe("no-answer");
    expect(judgeCall("full-charge", CHARGE_FULL, 1)).toBe("answer");
  });

  it("EARS-NB-06 a resident who never lifts is dark after one cadence", () => {
    let desk = reduce(createDesk(), { type: "start-round" });
    desk = reduce(ringOut(wind(desk, 80)), { type: "hangup" });
    desk = ringOut(wind(desk, 80));
    expect(desk.phase).toMatchObject({ kind: "no-answer", residentId: "marcus-pell" });
    expect(windowLit(desk, "marcus-pell")).toBe(false);
  });

  it("EARS-NB-07 a missed ring in rehearsal offers the party line", () => {
    let desk = reduce(createDesk(), { type: "start-round" });
    desk = reduce(ringOut(wind(desk, 80)), { type: "hangup" });
    desk = ringOut(wind(desk, 80));
    expect(desk.phase).toMatchObject({ kind: "no-answer", offerId: "nell-keene" });
  });

  it("EARS-NB-08 seating the party cord speaks the neighbor line", () => {
    let desk = reduce(createDesk(), { type: "start-round" });
    desk = reduce(ringOut(wind(desk, 80)), { type: "hangup" });
    desk = reduce(ringOut(wind(desk, 80)), { type: "seat-party" });
    expect(desk.phase.kind).toBe("connected");
    if (desk.phase.kind === "connected") {
      expect(desk.phase.party).toBe(true);
      expect(desk.phase.line).toMatch(/kitchen went dark/i);
      expect(caption(desk)).toBe(desk.phase.line);
    }
  });

  it("EARS-NB-09 a crank during a call stays on that call", () => {
    const connected = ringOut(wind(reduce(createDesk(), { type: "start-round" }), 80));
    const busy = reduce(connected, { type: "crank", delta: 40 });
    expect(busy.phase).toEqual(connected.phase);
    expect(busy.notice).toMatch(/busy/i);
  });

  it("EARS-NB-10 rejects an empty or oversized slip and trims a valid one", () => {
    expect(cleanSlip("   ").ok).toBe(false);
    expect(cleanSlip("x".repeat(281)).ok).toBe(false);
    expect(cleanSlip("  Check 3C.  ")).toEqual({ ok: true, text: "Check 3C." });
  });

  it("EARS-NB-11 a finished round has one peg for every resident", () => {
    let desk = reduce(createDesk(), { type: "start-round" }, 10);
    for (const charge of [80, 80, 80, 80, 100, 80]) {
      desk = ringOut(wind(desk, charge, 10), 10);
      desk = reduce(desk, desk.phase.kind === "no-answer" ? { type: "dismiss" } : { type: "hangup" }, 10);
    }
    expect(desk.round?.closed).toBe(true);
    expect(desk.round?.pegs).toHaveLength(HOUSE.length);
    expect(new Set(desk.round?.pegs.map((peg) => peg.residentId)).size).toBe(HOUSE.length);
    expect(desk.history).toHaveLength(HOUSE.length);
  });

  it("EARS-NB-12 only a missed ring darkens a window", () => {
    let desk = reduce(createDesk(), { type: "start-round" });
    desk = reduce(ringOut(wind(desk, 80)), { type: "hangup" });
    expect(windowLit(desk, "ada-voss")).toBe(true);
    desk = reduce(ringOut(wind(desk, 80)), { type: "dismiss" });
    expect(windowLit(desk, "marcus-pell")).toBe(false);
    desk = reduce(desk, { type: "close-book" });
    expect(windowLit(desk, "ivo-brandt")).toBe(true);
    expect(windowLit(desk, "june-hall")).toBe(true);
  });

  it("EARS-NB-13 releasing an idle crank writes nothing", () => {
    const desk = reduce(createDesk(), { type: "release" });
    expect(desk.history).toHaveLength(0);
    expect(desk.round).toBeNull();
    expect(desk.notice).toMatch(/wind the crank/i);
  });

  it("EARS-NB-14 every jack has a unique cadence", () => {
    const keys = HOUSE.map((resident) => cadenceKey(resident.cadence));
    expect(new Set(keys).size).toBe(HOUSE.length);
    expect(HOUSE.every((resident) => resident.cadence.length > 0)).toBe(true);
  });

  it("EARS-NB-16 a connected call always has a spoken line", () => {
    const desk = ringOut(wind(reduce(createDesk(), { type: "start-round" }), 90));
    expect(desk.phase.kind).toBe("connected");
    if (desk.phase.kind === "connected") expect(desk.phase.line.trim().length).toBeGreaterThan(0);
  });

  it("EARS-NB-17 an ordinary night lets Marcus answer and keeps Nell off the wire", () => {
    let desk = reduce(createDesk(), { type: "toggle-rehearsal" });
    expect(desk.rehearsal).toBe(false);
    desk = reduce(desk, { type: "start-round" });
    desk = reduce(ringOut(wind(desk, 80)), { type: "hangup" });
    desk = ringOut(wind(desk, 80));
    expect(desk.phase).toMatchObject({ kind: "connected", residentId: "marcus-pell", party: false });
  });

  it("EARS-NB-18 closing the book skips the rest without darkening them", () => {
    let desk = reduce(createDesk(), { type: "start-round" }, 5);
    desk = reduce(ringOut(wind(desk, 80, 5), 5), { type: "hangup" }, 5);
    desk = reduce(desk, { type: "close-book" }, 6);
    const skipped = desk.round?.pegs.filter((peg) => peg.outcome === "skipped") ?? [];
    expect(skipped).toHaveLength(HOUSE.length - 1);
    expect(windowLit(desk, "marcus-pell")).toBe(true);
    expect(windowLit(desk, "ada-voss")).toBe(true);
  });

  it("EARS-NB-19 the round ignores a different jack", () => {
    const open = reduce(createDesk(), { type: "start-round" });
    const desk = reduce(open, { type: "select", residentId: "ruth-cade" });
    expect(desk.notice).toMatch(/next jack/i);
    expect(desk.selectedId).toBe("ada-voss");
  });

  it("EARS-NB-20 strips control characters from a slip", () => {
    expect(cleanSlip("Check\u00003C")).toEqual({ ok: true, text: "Check3C" });
  });

  it("EARS-NB-28 strips bidirectional overrides from a slip", () => {
    expect(cleanSlip("\u202E3C is fine")).toEqual({ ok: true, text: "3C is fine" });
  });

  it("EARS-NB-29 strips carriage return from a slip", () => {
    expect(cleanSlip("line one\r\nline two")).toEqual({ ok: true, text: "line one\nline two" });
    expect(cleanSlip("only CR\r here")).toEqual({ ok: true, text: "only CR here" });
  });

  it("EARS-NB-30 a door answer records a door peg and keeps the window lit", () => {
    let desk = reduce(createDesk(), { type: "start-round" }, 5);
    // Ring Ada (prompt, answers on first cadence) then hang up
    desk = reduce(ringOut(wind(desk, 80, 5), 5), { type: "hangup" }, 5);
    // Ring Marcus (never in rehearsal) — no-answer
    desk = ringOut(wind(desk, 80, 5), 5);
    expect(desk.phase).toMatchObject({ kind: "no-answer", residentId: "marcus-pell" });
    // Operator presses the door button
    desk = reduce(desk, { type: "door" }, 6);
    expect(desk.phase.kind).toBe("idle");
    const peg = desk.round?.pegs.find((p) => p.residentId === "marcus-pell");
    expect(peg?.outcome).toBe("door");
    expect(windowLit(desk, "marcus-pell")).toBe(true);
  });

  it("EARS-NB-31 oversized draft is clamped to 1000 characters", () => {
    const long = "x".repeat(1200);
    const desk = reduce(createDesk(), { type: "set-draft", text: long });
    expect(desk.draft.length).toBe(1000);
  });

  it("EARS-NB-22 a party report still records the missed ring", () => {
    let desk = reduce(createDesk(), { type: "start-round" }, 4);
    desk = reduce(ringOut(wind(desk, 80, 4), 4), { type: "hangup" }, 4);
    desk = reduce(ringOut(wind(desk, 80, 4), 4), { type: "seat-party" }, 4);
    desk = reduce(desk, { type: "set-draft", text: "Check 3C. Nell says the kitchen light is out." });
    desk = reduce(desk, { type: "file-slip" }, 9);
    const peg = desk.round?.pegs.find((item) => item.residentId === "marcus-pell");
    expect(peg?.outcome).toBe("no-answer");
    expect(peg?.partyFromId).toBe("nell-keene");
    expect(peg?.slip).toMatch(/kitchen light/);
    expect(windowLit(desk, "marcus-pell")).toBe(false);
    expect(caption(desk)).toMatch(/kitchen went dark/);
    expect(caption(reduce(desk, { type: "crank", delta: 25 }))).toMatch(/Magneto/);
  });

  it("EARS-NB-26 keeps the spoken line up until the next wind", () => {
    const connected = ringOut(wind(reduce(createDesk(), { type: "start-round" }), 80));
    const hung = reduce(connected, { type: "hangup" });
    expect(caption(hung)).toMatch(/kettle is on/);
  });

  it("EARS-NB-25 a lit party lamp blocks the slip until the cord is seated", () => {
    let desk = reduce(createDesk(), { type: "start-round" }, 4);
    desk = reduce(ringOut(wind(desk, 80, 4), 4), { type: "hangup" }, 4);
    desk = ringOut(wind(desk, 80, 4), 4);
    desk = reduce(desk, { type: "set-draft", text: "Check 3C." });
    const pinned = reduce(desk, { type: "file-slip" }, 9);
    expect(pinned.phase.kind).toBe("no-answer");
    expect(pinned.round?.pegs.some((peg) => peg.residentId === "marcus-pell")).toBe(false);
    expect(pinned.notice).toMatch(/seat the party cord/i);
    const winding = reduce(reduce(createDesk(), { type: "start-round" }), { type: "crank", delta: 40 });
    const opened = reduce(winding, { type: "start-round" });
    expect(opened.notice).toMatch(/release the crank/i);
    expect(opened.phase.kind).toBe("cranking");
  });
});
