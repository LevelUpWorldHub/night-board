import { describe, expect, it } from "vitest";
import { createDesk, reduce } from "./exchange";
import { clearDesk, deserializeDesk, loadDesk, saveDesk, type MemoryStorage } from "./storage";
import type { Desk } from "./types";

function wind(desk: Desk, charge: number): Desk {
  let next = reduce(desk, { type: "crank", delta: Math.min(40, charge) });
  const have = next.phase.kind === "cranking" ? next.phase.charge : 0;
  if (have < charge) next = reduce(next, { type: "crank", delta: charge - have });
  return reduce(next, { type: "release" });
}

function ringOut(desk: Desk): Desk {
  let next = desk;
  for (let guard = 0; next.phase.kind === "ringing" && guard < 4; guard += 1) {
    next = reduce(next, { type: "cycle" });
  }
  return next;
}

class Memory implements MemoryStorage {
  values = new Map<string, string>();
  failWrites = false;
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.failWrites) throw new Error("quota");
    this.values.set(key, value);
  }
  removeItem(key: string): void {
    this.values.delete(key);
  }
}

describe("storage", () => {
  it("EARS-NB-15 a corrupt peg book fails soft", () => {
    const broken = deserializeDesk("{");
    expect(broken.ok).toBe(false);
    if (!broken.ok) {
      expect(broken.desk.storageError).toMatch(/could not be read/i);
      expect(broken.desk.history).toHaveLength(0);
    }
    const foreign = deserializeDesk(
      JSON.stringify({
        version: 1,
        rehearsal: true,
        history: [
          {
            id: "x",
            residentId: "nope",
            outcome: "answered",
            slip: null,
            partyFromId: null,
            partyLine: null,
            at: 1,
          },
        ],
        heardPartyFrom: [],
        seq: 2,
        round: null,
      }),
    );
    expect(foreign.ok).toBe(false);
    const bulky = deserializeDesk(
      JSON.stringify({
        version: 1,
        rehearsal: true,
        history: Array.from({ length: 81 }, (_, index) => ({
          id: `peg-${index}`,
          residentId: "ada-voss",
          outcome: "answered",
          slip: null,
          partyFromId: null,
          partyLine: null,
          at: index,
        })),
        heardPartyFrom: [],
        seq: 2,
        round: null,
      }),
    );
    expect(bulky.ok).toBe(false);
  });

  it("round-trips an idle desk and resumes an open round", () => {
    const memory = new Memory();
    let desk = reduce(createDesk(), { type: "start-round" }, 8);
    desk = reduce(desk, { type: "crank", delta: 40 }, 8);
    expect(saveDesk(memory, desk)).toBeNull();
    const loaded = loadDesk(memory);
    expect(loaded.ok).toBe(true);
    if (loaded.ok) {
      expect(loaded.desk.phase.kind).toBe("idle");
      expect(loaded.desk.round?.index).toBe(0);
      expect(loaded.desk.round?.closed).toBe(false);
      expect(loaded.desk.selectedId).toBe("ada-voss");
    }
  });

  it("EARS-NB-27 restores an open miss and drops a half-wound crank", () => {
    const memory = new Memory();
    let missed = reduce(createDesk(), { type: "start-round" }, 4);
    missed = reduce(ringOut(wind(missed, 80)), { type: "hangup" }, 4);
    missed = ringOut(wind(missed, 80));
    expect(missed.phase.kind).toBe("no-answer");
    saveDesk(memory, missed);
    const loaded = loadDesk(memory);
    expect(loaded.ok).toBe(true);
    if (loaded.ok) {
      expect(loaded.desk.phase).toMatchObject({ kind: "no-answer", residentId: "marcus-pell", offerId: "nell-keene" });
    }
    const winding = reduce(createDesk(), { type: "crank", delta: 40 });
    saveDesk(memory, winding);
    expect(loadDesk(memory).desk.phase.kind).toBe("idle");
  });

  it("reports a full browser store and can clear it", () => {
    const memory = new Memory();
    memory.failWrites = true;
    expect(saveDesk(memory, createDesk())).toMatch(/could not be saved/i);
    memory.failWrites = false;
    saveDesk(memory, createDesk());
    clearDesk(memory);
    expect(loadDesk(memory).desk.rehearsal).toBe(true);
  });
});
