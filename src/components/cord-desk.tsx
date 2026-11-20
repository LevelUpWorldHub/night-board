import { cadenceLabel } from "@/domain/cadence";
import { ringTarget } from "@/domain/exchange";
import { residentById } from "@/domain/house";
import type { Desk } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CordDesk({
  desk,
  onCrankStart,
  onCrankStop,
  onWind,
  onRelease,
  onSeat,
  onHangup,
  onDoor,
  onDismiss,
  onDraft,
  onFile,
  onStart,
  onClose,
}: {
  desk: Desk;
  onCrankStart: () => void;
  onCrankStop: () => void;
  onWind: () => void;
  onRelease: () => void;
  onSeat: () => void;
  onHangup: () => void;
  onDoor: () => void;
  onDismiss: () => void;
  onDraft: (text: string) => void;
  onFile: () => void;
  onStart: () => void;
  onClose: () => void;
}) {
  const targetId = ringTarget(desk);
  const resident = targetId ? residentById(targetId) : undefined;
  const charge = desk.phase.kind === "cranking" || desk.phase.kind === "ringing" ? desk.phase.charge : 0;
  const shutter =
    desk.phase.kind === "connected" && !desk.phase.party
      ? "down"
      : desk.phase.kind === "no-answer" || (desk.phase.kind === "connected" && desk.phase.party)
        ? "stuck"
        : "";
  const offer = desk.phase.kind === "no-answer" ? desk.phase.offerId : null;
  const offerName = offer ? residentById(offer)?.name : undefined;
  const blocked = desk.phase.kind === "ringing" || desk.phase.kind === "connected" || desk.phase.kind === "no-answer";
  const slipReady = desk.phase.kind === "connected" || (desk.phase.kind === "no-answer" && !offer);
  const tooLong = desk.draft.trim().length > 280;

  return (
    <section className="panel cord" aria-labelledby="cord-title">
      <div className={`shutter ${shutter}`} aria-hidden="true" />
      <p className="eyebrow">On the cord</p>
      <h2 id="cord-title" className="resident-name">
        {resident ? resident.name : "No jack"}
      </h2>
      <p className="hint">{resident ? `${resident.apartment}. ${resident.note}` : "Choose a window, then wind the magneto."}</p>
      {resident ? (
        <div className="pips" aria-label={`Ring cadence ${cadenceLabel(resident.cadence)}`}>
          {resident.cadence.map((pulse, index) => (
            <i key={`${resident.id}-${index}`} className={`pip ${pulse === "S" ? "short" : "long"}`} />
          ))}
        </div>
      ) : null}
      <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={charge} aria-label="Magneto charge">
        <span style={{ width: `${charge}%` }} />
      </div>
      <div className="crank-row">
        <button
          type="button"
          className="crank"
          aria-label="Crank the magneto. Hold to wind, release to ring."
          disabled={blocked}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            onCrankStart();
          }}
          onPointerUp={onCrankStop}
          onPointerCancel={onCrankStop}
          onKeyDown={(event) => {
            if ((event.key === " " || event.key === "Enter") && !event.repeat) {
              event.preventDefault();
              onCrankStart();
            }
          }}
          onKeyUp={(event) => {
            if (event.key === " " || event.key === "Enter") onCrankStop();
          }}
          onBlur={onCrankStop}
        >
          <span className="crank-handle" style={{ transform: `rotate(${charge * 3.2}deg)` }} />
        </button>
        <div className="cord-actions">
          <Button type="button" variant="secondary" disabled={blocked} onClick={onWind}>
            Wind one turn
          </Button>
          <Button type="button" disabled={blocked} onClick={onRelease}>
            Release the crank
          </Button>
        </div>
      </div>
      <div className="cord-actions">
        {offer && offerName ? (
          <Button type="button" onClick={onSeat}>
            Seat {offerName.split(" ")[0]}&apos;s cord
          </Button>
        ) : null}
        {desk.phase.kind === "connected" ? (
          <Button type="button" variant="secondary" onClick={onHangup}>
            Hang up
          </Button>
        ) : null}
        {desk.phase.kind === "no-answer" ? (
          <>
            <Button type="button" variant="secondary" onClick={onDoor}>
              Answered at the door
            </Button>
            <Button type="button" variant="outline" onClick={onDismiss}>
              Leave the window dark
            </Button>
          </>
        ) : null}
        <Button
          type="button"
          onClick={onStart}
          disabled={Boolean(desk.round && !desk.round.closed) || desk.phase.kind !== "idle"}
        >
          Start the night round
        </Button>
        <Button type="button" variant="outline" onClick={onClose} disabled={!desk.round || desk.round.closed || desk.phase.kind !== "idle"}>
          Close the book
        </Button>
      </div>
      <div className="slip">
        <Label htmlFor="slip">Message slip</Label>
        <Textarea
          id="slip"
          value={desk.draft}
          maxLength={1000}
          aria-invalid={tooLong}
          aria-describedby="slip-count"
          placeholder="A short note for this jack."
          onChange={(event) => onDraft(event.target.value)}
        />
        <p id="slip-count" className="hint">
          {desk.draft.trim().length}/280
        </p>
        <Button type="button" onClick={onFile} disabled={!slipReady}>
          Pin the slip
        </Button>
        {offer ? <p className="hint">Seat the party cord before you pin the slip.</p> : null}
      </div>
    </section>
  );
}
