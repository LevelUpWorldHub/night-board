import { residentById } from "@/domain/house";
import type { Desk, Peg } from "@/domain/types";

export function PegSheet({ desk }: { desk: Desk }) {
  const round = desk.round;
  const courtesy = desk.history.filter((peg) => !round?.pegs.some((item) => item.id === peg.id));

  return (
    <section className="paper book" aria-labelledby="sheet-title">
      <h2 id="sheet-title">{round ? "Night round" : "Peg sheet"}</h2>
      {!round && desk.history.length === 0 ? <p className="hint">The peg sheet is blank. Start the night round.</p> : null}
      {round ? (
        <ol className="peg-list">
          {round.order.map((id, index) => {
            const resident = residentById(id);
            const peg = round.pegs.find((item) => item.residentId === id);
            const current = !round.closed && index === round.index;
            if (!resident) return null;
            return (
              <li key={id} className={current ? "current" : undefined}>
                <span>
                  <strong>
                    {resident.name} · {resident.apartment}
                  </strong>
                  <PegDetail peg={peg} />
                </span>
                <PegMark peg={peg} current={current} />
              </li>
            );
          })}
        </ol>
      ) : (
        <PegHistory pegs={desk.history} />
      )}
      {round && courtesy.length > 0 ? (
        <>
          <h3>Off the round</h3>
          <PegHistory pegs={courtesy} />
        </>
      ) : null}
    </section>
  );
}

function PegHistory({ pegs }: { pegs: Peg[] }) {
  if (pegs.length === 0) return null;
  return (
    <ol className="peg-list">
      {pegs.map((peg) => {
        const resident = residentById(peg.residentId);
        return (
          <li key={peg.id}>
            <span>
              <strong>
                {resident?.name ?? peg.residentId} · {resident?.apartment}
              </strong>
              <PegDetail peg={peg} />
            </span>
            <PegMark peg={peg} current={false} />
          </li>
        );
      })}
    </ol>
  );
}

function PegDetail({ peg }: { peg: Peg | undefined }) {
  if (!peg?.slip && !peg?.partyLine) return null;
  return (
    <span className="peg-detail">
      {peg.partyLine ? peg.partyLine : null}
      {peg.partyLine && peg.slip ? " " : null}
      {peg.slip ?? ""}
    </span>
  );
}

function PegMark({ peg, current }: { peg: Peg | undefined; current: boolean }) {
  if (!peg) return <small className="peg-meta">{current ? "On the cord" : "Waiting"}</small>;
  if (peg.outcome === "no-answer") return <span className="stamp">No answer</span>;
  if (peg.outcome === "door") return <span className="ok">At the door</span>;
  if (peg.outcome === "skipped") return <small className="peg-meta">Not rung</small>;
  return <span className="ok">Answered</span>;
}
