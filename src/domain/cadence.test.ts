import { describe, expect, it } from "vitest";
import { cadenceDuration, cadenceKey, cadenceLabel, cadenceSchedule } from "./cadence";

describe("cadence", () => {
  it("spaces shorts and longs without overlapping", () => {
    const events = cadenceSchedule(["S", "L"]);
    expect(events[0]).toEqual({ at: 0, dur: 180 });
    expect(events[1]?.at).toBe(180 + 160);
    expect(cadenceDuration(["L", "L"])).toBe(520 + 160 + 520);
    expect(cadenceLabel(["S", "S", "S"])).toBe("short, short, short");
    expect(cadenceKey(["L", "S"])).toBe("LS");
  });
});
