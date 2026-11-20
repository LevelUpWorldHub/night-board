import type { Pulse } from "./types";

export const SHORT_MS = 180;
export const LONG_MS = 520;
export const GAP_MS = 160;

export function cadenceSchedule(cadence: Pulse[]): Array<{ at: number; dur: number }> {
  const events: Array<{ at: number; dur: number }> = [];
  let at = 0;
  cadence.forEach((pulse, index) => {
    const dur = pulse === "S" ? SHORT_MS : LONG_MS;
    events.push({ at, dur });
    at += dur;
    if (index < cadence.length - 1) at += GAP_MS;
  });
  return events;
}

export function cadenceDuration(cadence: Pulse[]): number {
  const events = cadenceSchedule(cadence);
  const last = events[events.length - 1];
  return last ? last.at + last.dur : 0;
}

export function cadenceLabel(cadence: Pulse[]): string {
  return cadence.map((pulse) => (pulse === "S" ? "short" : "long")).join(", ");
}

export function cadenceKey(cadence: Pulse[]): string {
  return cadence.join("");
}
