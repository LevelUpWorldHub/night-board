import { describe, expect, it } from "vitest";
import { createDesk, reduce } from "./exchange";
import { clearDesk, deserializeDesk, loadDesk, saveDesk, type MemoryStorage } from "./storage";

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
