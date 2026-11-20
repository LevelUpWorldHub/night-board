import { z } from "zod";
import { createDesk } from "./exchange";
import { residentById, roundOrder } from "./house";
import type { Desk, Peg, Phase, Round } from "./types";

export const STORAGE_KEY = "night-board:v1";

const pegSchema = z.object({
  id: z.string().min(1).max(40),
  residentId: z.string().max(80),
  outcome: z.enum(["answered", "no-answer", "door", "skipped"]),
  slip: z.string().max(280).nullable(),
  partyFromId: z.string().max(80).nullable(),
  partyLine: z.string().max(400).nullable(),
  at: z.number().int().nonnegative().max(8.64e15),
});

const roundSchema = z.object({
  id: z.string().min(1).max(40),
  order: z.array(z.string().max(80)).max(20),
  index: z.number().int().nonnegative().max(20),
  pegs: z.array(pegSchema).max(20),
  closed: z.boolean(),
});

const phaseSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("connected"),
    residentId: z.string().max(80),
    speakerId: z.string().max(80),
    party: z.boolean(),
    line: z.string().min(1).max(400),
  }),
  z.object({
    kind: z.literal("no-answer"),
    residentId: z.string().max(80),
    offerId: z.string().max(80).nullable(),
  }),
]);

const savedSchema = z.object({
  version: z.literal(1),
  rehearsal: z.boolean(),
  history: z.array(pegSchema).max(80),
  heardPartyFrom: z.array(z.string().max(80)).max(20),
  seq: z.number().int().positive().max(1_000_000),
  round: roundSchema.nullable(),
  held: z.string().max(400).nullable().optional(),
  phase: phaseSchema.nullable().optional(),
});

export interface MemoryStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type LoadResult = { ok: true; desk: Desk } | { ok: false; desk: Desk; error: string };

export function serializeDesk(desk: Desk): string {
  return JSON.stringify({
    version: 1 as const,
    rehearsal: desk.rehearsal,
    history: desk.history,
    heardPartyFrom: desk.heardPartyFrom,
    seq: desk.seq,
    round: desk.round,
    held: desk.held,
    phase: persistedPhase(desk.phase),
  });
}

export function deserializeDesk(raw: string): LoadResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return fail("The peg book in this browser could not be read.");
  }
  const result = savedSchema.safeParse(parsed);
  if (!result.success) return fail("The peg book in this browser is not a Night Board book.");
  if (!pegsKnown(result.data.history)) return fail("The peg book names a jack this house does not have.");
  if (result.data.round && !roundKnown(result.data.round)) {
    return fail("The open round does not match Harrow House.");
  }
  if (result.data.phase && !phaseKnown(result.data.phase)) {
    return fail("The open call names a jack this house does not have.");
  }
  const desk = createDesk();
  return {
    ok: true,
    desk: {
      ...desk,
      rehearsal: result.data.rehearsal,
      history: result.data.history,
      heardPartyFrom: result.data.heardPartyFrom.filter((id) => residentById(id)),
      seq: result.data.seq,
      round: result.data.round,
      held: result.data.held ?? null,
      phase: result.data.phase ?? { kind: "idle" },
      selectedId:
        result.data.round && !result.data.round.closed
          ? (result.data.round.order[result.data.round.index] ?? desk.selectedId)
          : desk.selectedId,
    },
  };
}

export function loadDesk(storage: MemoryStorage): LoadResult {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return { ok: true, desk: createDesk() };
  return deserializeDesk(raw);
}

export function saveDesk(storage: MemoryStorage, desk: Desk): string | null {
  try {
    storage.setItem(STORAGE_KEY, serializeDesk(desk));
    return null;
  } catch {
    return "The peg book could not be saved in this browser.";
  }
}

export function clearDesk(storage: MemoryStorage): void {
  storage.removeItem(STORAGE_KEY);
}

function persistedPhase(phase: Phase): Phase | null {
  if (phase.kind === "connected" || phase.kind === "no-answer") return phase;
  return null;
}

function pegsKnown(pegs: Peg[]): boolean {
  return pegs.every((peg) => residentById(peg.residentId) && (!peg.partyFromId || residentById(peg.partyFromId)));
}

function roundKnown(round: Round): boolean {
  const expected = roundOrder();
  if (round.order.length !== expected.length) return false;
  if (round.order.some((id, index) => id !== expected[index])) return false;
  if (round.index > round.order.length) return false;
  return pegsKnown(round.pegs);
}

function phaseKnown(phase: Extract<Phase, { kind: "connected" | "no-answer" }>): boolean {
  if (!residentById(phase.residentId)) return false;
  if (phase.kind === "connected") return Boolean(residentById(phase.speakerId));
  return !phase.offerId || Boolean(residentById(phase.offerId));
}

function fail(error: string): LoadResult {
  return { ok: false, desk: { ...createDesk(), storageError: error }, error };
}
