import { windowLit } from "@/domain/exchange";
import { residentById } from "@/domain/house";
import type { Desk } from "@/domain/types";

const FLOORS = [
  { floor: 4, label: "4" },
  { floor: 3, label: "3" },
  { floor: 2, label: "2" },
  { floor: 1, label: "1" },
  { floor: 0, label: "B" },
];

const ORDER = ["june-hall", "nell-keene", "marcus-pell", "ada-voss", "ivo-brandt", "ruth-cade"];

export function Building({
  desk,
  locked,
  onSelect,
}: {
  desk: Desk;
  locked: boolean;
  onSelect: (residentId: string) => void;
}) {
  return (
    <section className="panel building-panel" aria-labelledby="building-title">
      <h2 id="building-title">Harrow House</h2>
      <p className="hint">A dark window is a ring nobody answered.</p>
      <div className="building">
        {FLOORS.map((floor) => (
          <div className="floor" key={floor.floor}>
            <span className="floor-label">{floor.label}</span>
            <div className="windows">
              {ORDER.filter((id) => residentById(id)?.floor === floor.floor).map((id) => {
                const resident = residentById(id);
                if (!resident) return null;
                const lit = windowLit(desk, resident.id);
                const current = currentJack(desk) === resident.id;
                const lamp =
                  (desk.phase.kind === "no-answer" && desk.phase.offerId === resident.id) ||
                  (desk.phase.kind === "connected" && desk.phase.party && desk.phase.speakerId === resident.id);
                return (
                  <button
                    key={resident.id}
                    type="button"
                    className={`window${lit ? " lit" : " dark"}${current ? " current" : ""}${lamp ? " lamp" : ""}`}
                    aria-pressed={current}
                    aria-label={`${resident.name}, apartment ${resident.apartment}, ${lit ? "window lit" : "window dark"}`}
                    disabled={locked && !current}
                    onClick={() => onSelect(resident.id)}
                  >
                    <small>{resident.apartment}</small>
                    {resident.name.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function currentJack(desk: Desk): string | null {
  if (desk.round && !desk.round.closed) return desk.round.order[desk.round.index] ?? null;
  if (desk.phase.kind === "ringing" || desk.phase.kind === "connected" || desk.phase.kind === "no-answer") {
    return desk.phase.residentId;
  }
  return desk.selectedId;
}
