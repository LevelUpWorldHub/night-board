export type Pulse = "S" | "L";

export type Policy = "prompt" | "second-cycle" | "full-charge" | "never";

export interface Resident {
  id: string;
  name: string;
  apartment: string;
  floor: number;
  cadence: Pulse[];
  policy: Policy;
  listenIn: boolean;
  answerLine: string;
  listenLine: string;
  laterLine: string;
  note: string;
}

export type Phase =
  | { kind: "idle" }
  | { kind: "cranking"; charge: number }
  | { kind: "ringing"; residentId: string; cycles: number; charge: number }
  | {
      kind: "connected";
      residentId: string;
      speakerId: string;
      party: boolean;
      line: string;
    }
  | { kind: "no-answer"; residentId: string; offerId: string | null };

export type PegOutcome = "answered" | "no-answer" | "door" | "skipped";

export interface Peg {
  id: string;
  residentId: string;
  outcome: PegOutcome;
  slip: string | null;
  partyFromId: string | null;
  partyLine: string | null;
  at: number;
}

export interface Round {
  id: string;
  order: string[];
  index: number;
  pegs: Peg[];
  closed: boolean;
}

export interface Desk {
  rehearsal: boolean;
  phase: Phase;
  selectedId: string | null;
  round: Round | null;
  history: Peg[];
  notice: string | null;
  heardPartyFrom: string[];
  storageError: string | null;
  draft: string;
  seq: number;
  held: string | null;
}

export type Action =
  | { type: "crank"; delta: number }
  | { type: "release" }
  | { type: "cycle" }
  | { type: "select"; residentId: string }
  | { type: "seat-party" }
  | { type: "hangup" }
  | { type: "set-draft"; text: string }
  | { type: "file-slip" }
  | { type: "door" }
  | { type: "dismiss" }
  | { type: "start-round" }
  | { type: "close-book" }
  | { type: "toggle-rehearsal" }
  | { type: "reset" };
