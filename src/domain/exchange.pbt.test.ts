import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { CHARGE_MAX, createDesk, reduce } from "./exchange";
import { HOUSE } from "./house";
import type { Action, Desk } from "./types";

const ids = HOUSE.map((resident) => resident.id);

const actionArb: fc.Arbitrary<Action> = fc.oneof(
  fc.record({ type: fc.constant("crank" as const), delta: fc.double({ noNaN: false, min: -10, max: 80 }) }),
  fc.constant({ type: "release" as const }),
  fc.constant({ type: "cycle" as const }),
  fc.record({ type: fc.constant("select" as const), residentId: fc.constantFrom(...ids, "nobody") }),
  fc.constant({ type: "seat-party" as const }),
  fc.constant({ type: "hangup" as const }),
  fc.record({ type: fc.constant("set-draft" as const), text: fc.string({ maxLength: 40 }) }),
  fc.constant({ type: "file-slip" as const }),
  fc.constant({ type: "door" as const }),
  fc.constant({ type: "dismiss" as const }),
  fc.constant({ type: "start-round" as const }),
  fc.constant({ type: "close-book" as const }),
  fc.constant({ type: "toggle-rehearsal" as const }),
  fc.constant({ type: "reset" as const }),
);

function chargeOf(desk: Desk): number | null {
  if (desk.phase.kind === "cranking" || desk.phase.kind === "ringing") return desk.phase.charge;
  return null;
}

describe("exchange properties", () => {
  it("EARS-NB-23 charge stays inside the magneto scale", () => {
    fc.assert(
      fc.property(fc.array(fc.double({ noNaN: false, min: -1000, max: 1000 }), { maxLength: 30 }), (deltas) => {
        let desk = createDesk();
        for (const delta of deltas) desk = reduce(desk, { type: "crank", delta });
        const charge = chargeOf(desk);
        if (charge !== null) {
          expect(charge).toBeGreaterThanOrEqual(0);
          expect(charge).toBeLessThanOrEqual(CHARGE_MAX);
        }
      }),
      { numRuns: 40 },
    );
  });

  it("EARS-NB-24 random calls never throw and keep a single cord", () => {
    fc.assert(
      fc.property(fc.array(actionArb, { maxLength: 40 }), (actions) => {
        let desk = createDesk();
        for (const action of actions) desk = reduce(desk, action, 3);
        expect(desk.history.length).toBeLessThanOrEqual(80);
        if (desk.phase.kind === "connected") {
          expect(ids).toContain(desk.phase.speakerId);
          expect(ids).toContain(desk.phase.residentId);
          expect(desk.phase.line.trim().length).toBeGreaterThan(0);
        }
      }),
      { numRuns: 30 },
    );
  });

  it("EARS-NB-21 the peg book drops calls past the cap", () => {
    let desk = createDesk();
    for (let index = 0; index < 90; index += 1) {
      desk = reduce(desk, { type: "crank", delta: 40 }, index);
      desk = reduce(desk, { type: "crank", delta: 40 }, index);
      desk = reduce(desk, { type: "release" }, index);
      if (desk.phase.kind === "ringing") desk = reduce(desk, { type: "cycle" }, index);
      if (desk.phase.kind === "connected" || desk.phase.kind === "no-answer") {
        desk = reduce(desk, { type: "hangup" }, index);
      }
      if (desk.phase.kind === "no-answer") desk = reduce(desk, { type: "dismiss" }, index);
    }
    expect(desk.history.length).toBeLessThanOrEqual(80);
  });

  it("EARS-NB-31 draft is always clamped to at most 1000 characters", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 2000 }), (text) => {
        const desk = reduce(createDesk(), { type: "set-draft", text });
        expect(desk.draft.length).toBeLessThanOrEqual(1000);
      }),
      { numRuns: 50 },
    );
  });
});
