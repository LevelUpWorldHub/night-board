import { cadenceLabel } from "./cadence";
import { CHARGE_FULL, CHARGE_TO_RING } from "./exchange";
import { residentById } from "./house";
import type { Desk } from "./types";

export function caption(desk: Desk): string {
  const phase = desk.phase;
  if (phase.kind === "cranking") {
    if (phase.charge >= CHARGE_FULL) return `Magneto at ${phase.charge}. The needle is in the brass.`;
    if (phase.charge >= CHARGE_TO_RING) return `Magneto at ${phase.charge}. Enough to ring.`;
    return `Magneto at ${phase.charge}. Wind further.`;
  }
  if (phase.kind === "ringing") {
    const resident = residentById(phase.residentId);
    if (!resident) return "Ringing an empty jack.";
    return `Ringing ${resident.name}, ${resident.apartment}. ${cadenceLabel(resident.cadence)}.`;
  }
  if (phase.kind === "connected") return phase.line;
  if (phase.kind === "no-answer") {
    const resident = residentById(phase.residentId);
    const name = resident ? resident.name : "The resident";
    const offer = phase.offerId ? residentById(phase.offerId) : undefined;
    const lamp = offer ? ` ${offer.name}'s jack lamp is lit.` : "";
    return `${name} did not lift. The window is dark.${lamp}`;
  }
  if (desk.held) return desk.held;
  return desk.notice ?? "The board is quiet. Start the night round when the house is in.";
}

export function clockLabel(rehearsal: boolean, now: Date): string {
  if (rehearsal) return "11:58";
  const hours = now.getHours().toString().padStart(2, "0");
  const minutes = now.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}
