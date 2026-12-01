import { HOUSE, residentById, roundOrder } from "./house";
import type { Action, Desk, Peg, PegOutcome, Phase, Policy, Resident } from "./types";

export const CHARGE_TO_RING = 70;
export const CHARGE_FULL = 95;
export const CHARGE_MAX = 100;
export const MAX_CYCLES = 2;
export const SLIP_MAX = 280;
export const DRAFT_MAX = 1000;
export const HISTORY_MAX = 80;
const DELTA_MAX = 40;

export type Judgment = "answer" | "keep-ringing" | "no-answer";

export function createDesk(): Desk {
  return {
    rehearsal: true,
    phase: { kind: "idle" },
    selectedId: HOUSE[0]?.id ?? null,
    round: null,
    history: [],
    notice: null,
    heardPartyFrom: [],
    storageError: null,
    draft: "",
    seq: 1,
    held: null,
  };
}

export function effectivePolicy(resident: Resident, rehearsal: boolean): Policy {
  if (!rehearsal && resident.id === "marcus-pell") return "prompt";
  return resident.policy;
}

export function effectiveListen(resident: Resident, rehearsal: boolean): boolean {
  return rehearsal && resident.listenIn;
}

export function judgeCall(policy: Policy, charge: number, cycles: number): Judgment {
  const answered =
    (policy === "prompt" && cycles >= 1) ||
    (policy === "second-cycle" && cycles >= 2) ||
    (policy === "full-charge" && cycles >= 1 && charge >= CHARGE_FULL);
  if (answered) return "answer";
  const limit = policy === "never" ? 1 : MAX_CYCLES;
  if (cycles >= limit) return "no-answer";
  return "keep-ringing";
}

export function ringTarget(desk: Desk): string | null {
  if (desk.round && !desk.round.closed) {
    return desk.round.order[desk.round.index] ?? null;
  }
  return desk.selectedId;
}

export function cleanSlip(input: string): { ok: true; text: string } | { ok: false; reason: string } {
  const text = input.replace(/[\u0000-\u0008\u000B-\u000D\u000E-\u001F\u202A-\u202E\u2066-\u2069]/g, "").trim();
  if (!text) return { ok: false, reason: "The slip is blank." };
  if (text.length > SLIP_MAX) return { ok: false, reason: "A slip holds 280 characters." };
  return { ok: true, text };
}

export function windowLit(desk: Desk, residentId: string): boolean {
  const phase = desk.phase;
  if (
    (phase.kind === "no-answer" || (phase.kind === "connected" && phase.party)) &&
    phase.residentId === residentId
  ) {
    return false;
  }
  const pegs = [...desk.history, ...(desk.round?.pegs ?? [])];
  for (let index = pegs.length - 1; index >= 0; index -= 1) {
    const peg = pegs[index];
    if (peg.residentId !== residentId) continue;
    if (peg.outcome === "skipped") return true;
    return peg.outcome !== "no-answer";
  }
  return true;
}

export function reduce(desk: Desk, action: Action, now = 0): Desk {
  switch (action.type) {
    case "reset":
      return createDesk();
    case "crank":
      return crank(desk, action.delta);
    case "release":
      return release(desk);
    case "cycle":
      return cycle(desk);
    case "select":
      return select(desk, action.residentId);
    case "seat-party":
      return seatParty(desk);
    case "hangup":
      return hangup(desk, now);
    case "set-draft":
      return { ...desk, draft: action.text.slice(0, DRAFT_MAX) };
    case "file-slip":
      return fileSlip(desk, now);
    case "door":
      return door(desk, now);
    case "dismiss":
      return dismiss(desk, now);
    case "start-round":
      return startRound(desk);
    case "close-book":
      return closeBook(desk, now);
    case "toggle-rehearsal":
      return toggleRehearsal(desk);
    default: {
      const unreachable: never = action;
      return unreachable;
    }
  }
}

function crank(desk: Desk, delta: number): Desk {
  if (desk.phase.kind === "connected") {
    return { ...desk, notice: "The line is busy. Hang up before you ring again." };
  }
  if (desk.phase.kind === "ringing") {
    return { ...desk, notice: "Let the cadence finish." };
  }
  if (desk.phase.kind === "no-answer") {
    return { ...desk, notice: "Close this jack before you ring another." };
  }
  const current = desk.phase.kind === "cranking" ? desk.phase.charge : 0;
  const charge = clampCharge(current + clampDelta(delta));
  return { ...desk, phase: { kind: "cranking", charge }, notice: null, held: null };
}

function release(desk: Desk): Desk {
  if (desk.phase.kind !== "cranking") {
    return { ...desk, notice: "Wind the crank first." };
  }
  if (desk.phase.charge < CHARGE_TO_RING) {
    return { ...desk, phase: { kind: "idle" }, notice: "The magneto didn't catch. Wind it further." };
  }
  const target = ringTarget(desk);
  if (!target || !residentById(target)) {
    return { ...desk, phase: { kind: "idle" }, notice: "Seat the cord on a jack first." };
  }
  const phase: Phase = {
    kind: "ringing",
    residentId: target,
    cycles: 0,
    charge: desk.phase.charge,
  };
  return { ...desk, phase, notice: null };
}

function cycle(desk: Desk): Desk {
  if (desk.phase.kind !== "ringing") return desk;
  const resident = residentById(desk.phase.residentId);
  if (!resident) return { ...desk, phase: { kind: "idle" }, notice: "That jack is empty." };
  const cycles = desk.phase.cycles + 1;
  const judgment = judgeCall(effectivePolicy(resident, desk.rehearsal), desk.phase.charge, cycles);
  if (judgment === "keep-ringing") {
    return {
      ...desk,
      phase: { ...desk.phase, cycles },
      notice: `${resident.name} has not lifted. Let the cadence play again.`,
    };
  }
  if (judgment === "answer") {
    return {
      ...desk,
      phase: {
        kind: "connected",
        residentId: resident.id,
        speakerId: resident.id,
        party: false,
        line: spokenLine(desk, resident),
      },
      notice: null,
    };
  }
  const offer = partyOffer(desk, resident.id);
  return {
    ...desk,
    phase: { kind: "no-answer", residentId: resident.id, offerId: offer?.id ?? null },
    notice: offer ? `${offer.name}'s jack lamp is lit. She is on the wire.` : `${resident.name} did not answer.`,
  };
}

function select(desk: Desk, residentId: string): Desk {
  if (!residentById(residentId)) return desk;
  if (desk.phase.kind !== "idle" && desk.phase.kind !== "cranking") {
    return { ...desk, notice: "Finish the call on the cord before you move the jack." };
  }
  if (desk.round && !desk.round.closed) {
    return { ...desk, notice: "The night round already has the next jack." };
  }
  return { ...desk, selectedId: residentId, notice: null };
}

function seatParty(desk: Desk): Desk {
  if (desk.phase.kind !== "no-answer" || !desk.phase.offerId) {
    return { ...desk, notice: "Nobody else is on the wire." };
  }
  const speaker = residentById(desk.phase.offerId);
  if (!speaker || !speaker.listenLine) {
    return { ...desk, notice: "Nobody else is on the wire." };
  }
  return {
    ...desk,
    phase: {
      kind: "connected",
      residentId: desk.phase.residentId,
      speakerId: speaker.id,
      party: true,
      line: speaker.listenLine,
    },
    notice: null,
  };
}

function hangup(desk: Desk, now: number): Desk {
  if (desk.phase.kind !== "connected") {
    return { ...desk, notice: "The cord is already down." };
  }
  const phase = desk.phase;
  return record(desk, now, {
    residentId: phase.residentId,
    outcome: phase.party ? "no-answer" : "answered",
    slip: null,
    partyFromId: phase.party ? phase.speakerId : null,
    partyLine: phase.party ? phase.line : null,
  });
}

function fileSlip(desk: Desk, now: number): Desk {
  const cleaned = cleanSlip(desk.draft);
  if (!cleaned.ok) return { ...desk, notice: cleaned.reason };
  if (desk.phase.kind === "no-answer" && desk.phase.offerId) {
    return { ...desk, notice: "Seat the party cord before you pin the slip." };
  }
  if (desk.phase.kind === "connected") {
    const phase = desk.phase;
    return record(desk, now, {
      residentId: phase.residentId,
      outcome: phase.party ? "no-answer" : "answered",
      slip: cleaned.text,
      partyFromId: phase.party ? phase.speakerId : null,
      partyLine: phase.party ? phase.line : null,
    });
  }
  if (desk.phase.kind === "no-answer") {
    return record(desk, now, {
      residentId: desk.phase.residentId,
      outcome: "no-answer",
      slip: cleaned.text,
      partyFromId: null,
      partyLine: null,
    });
  }
  return { ...desk, notice: "There is no open jack to pin that slip to." };
}

function door(desk: Desk, now: number): Desk {
  if (desk.phase.kind !== "no-answer") {
    return { ...desk, notice: "A door answer only follows a missed ring." };
  }
  return record(desk, now, {
    residentId: desk.phase.residentId,
    outcome: "door",
    slip: null,
    partyFromId: null,
    partyLine: null,
  });
}

function dismiss(desk: Desk, now: number): Desk {
  if (desk.phase.kind !== "no-answer") {
    return { ...desk, notice: "There is no dark window to leave." };
  }
  return record(desk, now, {
    residentId: desk.phase.residentId,
    outcome: "no-answer",
    slip: null,
    partyFromId: null,
    partyLine: null,
  });
}

function startRound(desk: Desk): Desk {
  const busy = refuseUnlessIdle(desk);
  if (busy) return { ...desk, notice: busy };
  if (desk.round && !desk.round.closed) {
    return { ...desk, notice: "A round is already open." };
  }
  const order = roundOrder();
  return {
    ...desk,
    seq: desk.seq + 1,
    selectedId: order[0] ?? null,
    notice: "Night round open. Wind the crank for the first jack.",
    held: null,
    round: { id: `round-${desk.seq}`, order, index: 0, pegs: [], closed: false },
  };
}

function closeBook(desk: Desk, now: number): Desk {
  const busy = refuseUnlessIdle(desk);
  if (busy) return { ...desk, notice: busy };
  if (!desk.round || desk.round.closed) {
    return { ...desk, notice: "The book is already shut." };
  }
  const skips = desk.round.order.slice(desk.round.index).map((residentId, offset) =>
    makePeg(desk.seq + offset, now + offset, {
      residentId,
      outcome: "skipped",
      slip: null,
      partyFromId: null,
      partyLine: null,
    }),
  );
  const pegs = [...desk.round.pegs, ...skips];
  return {
    ...desk,
    seq: desk.seq + skips.length,
    phase: { kind: "idle" },
    draft: "",
    notice: "The night round is in the book. Unrung jacks were left as they were.",
    history: [...desk.history, ...pegs].slice(-HISTORY_MAX),
    round: { ...desk.round, pegs, index: desk.round.order.length, closed: true },
  };
}

function toggleRehearsal(desk: Desk): Desk {
  const busy = refuseUnlessIdle(desk);
  if (busy) return { ...desk, notice: busy };
  if (desk.round && !desk.round.closed) {
    return { ...desk, notice: "Close the book before you change the house rules." };
  }
  const rehearsal = !desk.rehearsal;
  return {
    ...desk,
    rehearsal,
    notice: rehearsal
      ? "Dress rehearsal. Marcus does not lift. Nell comes on the wire if someone misses."
      : "Ordinary night. Marcus answers. Nell stays on her own jack.",
  };
}

function record(desk: Desk, now: number, partial: Omit<Peg, "id" | "at">): Desk {
  const peg = makePeg(desk.seq, now, partial);
  const heard =
    peg.partyFromId && !desk.heardPartyFrom.includes(peg.partyFromId)
      ? [...desk.heardPartyFrom, peg.partyFromId]
      : desk.heardPartyFrom;

  if (desk.round && !desk.round.closed) {
    const pegs = [...desk.round.pegs, peg];
    const index = desk.round.index + 1;
    const done = index >= desk.round.order.length;
    const round = { ...desk.round, pegs, index, closed: done };
    return {
      ...desk,
      seq: desk.seq + 1,
      phase: { kind: "idle" },
      draft: "",
      heardPartyFrom: heard,
      round,
      selectedId: done ? desk.selectedId : (round.order[index] ?? desk.selectedId),
      history: done ? [...desk.history, ...pegs].slice(-HISTORY_MAX) : desk.history,
      notice: done ? "The night round is in the book." : null,
      held: heldLine(partial),
      storageError: null,
    };
  }

  return {
    ...desk,
    seq: desk.seq + 1,
    phase: { kind: "idle" },
    draft: "",
    heardPartyFrom: heard,
    history: [...desk.history, peg].slice(-HISTORY_MAX),
    notice: null,
    held: heldLine(partial),
    storageError: null,
  };
}

function makePeg(seq: number, now: number, partial: Omit<Peg, "id" | "at">): Peg {
  return {
    ...partial,
    id: `peg-${seq}`,
    at: Number.isFinite(now) && now >= 0 ? Math.floor(now) : 0,
  };
}

function heldLine(partial: Omit<Peg, "id" | "at">): string | null {
  if (partial.partyLine) return partial.partyLine;
  if (partial.outcome === "answered") return residentById(partial.residentId)?.answerLine ?? null;
  if (partial.outcome === "no-answer") {
    const resident = residentById(partial.residentId);
    return resident ? `${resident.name} did not lift. The window is dark.` : null;
  }
  return null;
}

function spokenLine(desk: Desk, resident: Resident): string {
  if (desk.heardPartyFrom.includes(resident.id) && resident.laterLine) return resident.laterLine;
  return resident.answerLine;
}

function partyOffer(desk: Desk, missedId: string): Resident | undefined {
  return HOUSE.find((resident) => resident.id !== missedId && effectiveListen(resident, desk.rehearsal));
}

function refuseUnlessIdle(desk: Desk): string | null {
  switch (desk.phase.kind) {
    case "idle":
      return null;
    case "cranking":
      return "Release the crank before you change the book.";
    case "ringing":
      return "Let the cadence finish.";
    default:
      return "Hang up before you change the book.";
  }
}

function clampCharge(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(CHARGE_MAX, Math.round(value)));
}

function clampDelta(delta: number): number {
  if (!Number.isFinite(delta) || delta <= 0) return 0;
  return Math.min(DELTA_MAX, delta);
}

export function pegOutcomeDark(outcome: PegOutcome): boolean {
  return outcome === "no-answer";
}
