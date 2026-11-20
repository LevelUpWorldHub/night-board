import type { Resident } from "./types";

export const HOUSE: Resident[] = [
  {
    id: "ada-voss",
    name: "Ada Voss",
    apartment: "2B",
    floor: 2,
    cadence: ["L", "L"],
    policy: "prompt",
    listenIn: false,
    answerLine: "Ada Voss, 2B. I'm in. The kettle is on.",
    listenLine: "",
    laterLine: "",
    note: "Answers on the first cadence.",
  },
  {
    id: "marcus-pell",
    name: "Marcus Pell",
    apartment: "3C",
    floor: 3,
    cadence: ["S", "S", "S"],
    policy: "never",
    listenIn: false,
    answerLine: "Marcus Pell, 3C. I'm here.",
    listenLine: "",
    laterLine: "",
    note: "Dress rehearsal: he does not lift. Ordinary night: he answers on the first cadence.",
  },
  {
    id: "ivo-brandt",
    name: "Ivo Brandt",
    apartment: "1A",
    floor: 1,
    cadence: ["L", "S", "L"],
    policy: "second-cycle",
    listenIn: false,
    answerLine: "Ivo Brandt, 1A. Sorry. I was on the stairs.",
    listenLine: "",
    laterLine: "",
    note: "He lifts on the second cadence, not the first.",
  },
  {
    id: "june-hall",
    name: "June Hall",
    apartment: "4A",
    floor: 4,
    cadence: ["L", "L", "S"],
    policy: "prompt",
    listenIn: false,
    answerLine: "June Hall, 4A. I heard you. I'm in.",
    listenLine: "",
    laterLine: "",
    note: "Hard of hearing. The long pulses are for her.",
  },
  {
    id: "ruth-cade",
    name: "Ruth Cade",
    apartment: "B",
    floor: 0,
    cadence: ["S", "L"],
    policy: "full-charge",
    listenIn: false,
    answerLine: "Ruth Cade, superintendent. The boiler is behaving.",
    listenLine: "",
    laterLine: "",
    note: "Lifts only when the magneto needle sits in the brass.",
  },
  {
    id: "nell-keene",
    name: "Nell Keene",
    apartment: "3B",
    floor: 3,
    cadence: ["S", "L", "S"],
    policy: "prompt",
    listenIn: true,
    answerLine: "Nell Keene, 3B. I'm in. The dog upstairs has been barking.",
    listenLine:
      "Nell Keene, 3B, on the party line. His kitchen went dark an hour ago. The dog is still inside.",
    laterLine: "Nell Keene, 3B. Still here. I already told you about 3C.",
    note: "Shares the wire. In the dress rehearsal she lifts after a missed ring.",
  },
];

const byId = new Map(HOUSE.map((resident) => [resident.id, resident]));

export function residentById(id: string): Resident | undefined {
  return byId.get(id);
}

export function roundOrder(): string[] {
  return HOUSE.map((resident) => resident.id);
}
