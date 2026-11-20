"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Building } from "@/components/building";
import { CordDesk } from "@/components/cord-desk";
import { PegSheet } from "@/components/peg-sheet";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cadenceDuration, cadenceSchedule } from "@/domain/cadence";
import { caption, clockLabel } from "@/domain/caption";
import { createDesk, reduce } from "@/domain/exchange";
import { residentById } from "@/domain/house";
import { clearDesk, loadDesk, saveDesk } from "@/domain/storage";
import type { Action, Desk } from "@/domain/types";
import { ExchangeAudio } from "@/lib/exchange-audio";

export function NightBoard() {
  const [desk, setDesk] = useState<Desk>(createDesk);
  const [ready, setReady] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [clockNow, setClockNow] = useState(() => new Date(0));
  const audioRef = useRef<ExchangeAudio | null>(null);
  const soundRef = useRef(true);
  const cranking = useRef<number | null>(null);
  const previous = useRef(desk.phase.kind);

  const dispatch = useCallback((action: Action) => {
    setDesk((current) => reduce(current, action, Date.now()));
  }, []);

  useEffect(() => {
    const result = loadDesk(window.localStorage);
    setDesk(result.desk);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const error = saveDesk(window.localStorage, desk);
    if (error) {
      setDesk((current) => (current.storageError === error ? current : { ...current, storageError: error }));
    }
  }, [desk, ready]);

  useEffect(() => {
    const tick = () => setClockNow(new Date());
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    const kind = desk.phase.kind;
    const before = previous.current;
    previous.current = kind;
    if (!soundRef.current) return;
    if ((kind === "connected" || kind === "no-answer") && before === "ringing") {
      audioRef.current ??= new ExchangeAudio();
      audioRef.current.shutter();
    }
  }, [desk.phase]);

  useEffect(() => {
    if (desk.phase.kind !== "ringing") return;
    const resident = residentById(desk.phase.residentId);
    if (!resident) return;
    let cancelled = false;
    const timers: number[] = [];
    for (const event of cadenceSchedule(resident.cadence)) {
      timers.push(
        window.setTimeout(() => {
          if (cancelled || !soundRef.current) return;
          audioRef.current ??= new ExchangeAudio();
          audioRef.current.pulse(event.dur >= 400);
        }, event.at),
      );
    }
    timers.push(
      window.setTimeout(() => {
        if (!cancelled) dispatch({ type: "cycle" });
      }, cadenceDuration(resident.cadence) + 160),
    );
    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [desk.phase, dispatch]);

  const stopCrank = useCallback(() => {
    if (cranking.current === null) return;
    window.clearInterval(cranking.current);
    cranking.current = null;
    dispatch({ type: "release" });
  }, [dispatch]);

  const startCrank = useCallback(() => {
    if (cranking.current !== null) return;
    dispatch({ type: "crank", delta: 8 });
    cranking.current = window.setInterval(() => dispatch({ type: "crank", delta: 8 }), 45);
  }, [dispatch]);

  const releaseCrank = useCallback(() => {
    if (cranking.current !== null) {
      window.clearInterval(cranking.current);
      cranking.current = null;
    }
    dispatch({ type: "release" });
  }, [dispatch]);

  useEffect(
    () => () => {
      if (cranking.current !== null) window.clearInterval(cranking.current);
    },
    [],
  );

  const line = caption(desk);
  const extra = desk.notice && desk.notice !== line ? desk.notice : null;
  const locked = Boolean(desk.round && !desk.round.closed);

  return (
    <main className="desk" aria-busy={!ready}>
      <a className="skip-link" href="#cord-title">
        Skip to the cord
      </a>
      <div className="desk-shell">
        <header className="mast">
          <div>
            <p className="eyebrow">Manual exchange</p>
            <h1 className="wordmark">
              <span>Harrow House</span>
              Night Board
            </h1>
          </div>
          <div>
            <p className="clock" aria-label={desk.rehearsal ? "Dress rehearsal time 11:58" : "Local time"}>
              {ready ? clockLabel(desk.rehearsal, clockNow) : "11:58"}
            </p>
            <div className="mast-actions">
              <Button type="button" variant={desk.rehearsal ? "default" : "outline"} onClick={() => dispatch({ type: "toggle-rehearsal" })}>
                {desk.rehearsal ? "Dress rehearsal" : "Ordinary night"}
              </Button>
              <Button type="button" variant="outline" aria-pressed={soundOn} onClick={() => setSoundOn((value) => !value)}>
                {soundOn ? "Sound on" : "Sound off"}
              </Button>
              <AboutDialog />
              <ResetDialog
                onReset={() => {
                  clearDesk(window.localStorage);
                  dispatch({ type: "reset" });
                }}
              />
              <Button type="button" variant="ghost" onClick={() => window.print()}>
                Print the sheet
              </Button>
            </div>
          </div>
        </header>
        {!ready ? <p className="boot">Reading the peg book…</p> : null}
        {desk.storageError ? (
          <p className="alert" role="alert">
            {desk.storageError}
          </p>
        ) : null}
        <p className="mouthpiece" aria-live="polite">
          {line}
        </p>
        {extra ? (
          <p className="notice" role="status">
            {extra}
          </p>
        ) : null}
        <div className="desk-grid">
          <Building desk={desk} locked={locked} onSelect={(residentId) => dispatch({ type: "select", residentId })} />
          <CordDesk
            desk={desk}
            onCrankStart={startCrank}
            onCrankStop={stopCrank}
            onWind={() => dispatch({ type: "crank", delta: 25 })}
            onRelease={releaseCrank}
            onSeat={() => dispatch({ type: "seat-party" })}
            onHangup={() => dispatch({ type: "hangup" })}
            onDoor={() => dispatch({ type: "door" })}
            onDismiss={() => dispatch({ type: "dismiss" })}
            onDraft={(text) => dispatch({ type: "set-draft", text })}
            onFile={() => dispatch({ type: "file-slip" })}
            onStart={() => dispatch({ type: "start-round" })}
            onClose={() => dispatch({ type: "close-book" })}
          />
          <PegSheet desk={desk} />
        </div>
        <p className="honesty">
          These six residents are simulated. Night Board keeps the switchboard and the peg sheet. It does not place a telephone call.
        </p>
      </div>
    </main>
  );
}

function AboutDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          About the exchange
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>A night round, not a notification</DialogTitle>
          <DialogDescription>
            Telephone reassurance is a person ringing down a list. Silence is the event. Manual switchboards made that physical: the shutter dropped when someone lifted, and it stayed up when they did not. A party line was one shared wire, so a neighbor could come on after a miss.
          </DialogDescription>
        </DialogHeader>
        <p>
          Harrow House is a dress rehearsal of that apparatus. Wind the magneto, ring the jacks in order, and peg a dark window. Nobody is called. There is no account.
        </p>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button">Back to the board</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ResetDialog({ onReset }: { onReset: () => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          Clear the book
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Clear this browser&apos;s peg book?</DialogTitle>
          <DialogDescription>The sheet on this computer is removed. The house itself does not change.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Keep the sheet
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button type="button" variant="destructive" onClick={onReset}>
              Clear the book
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
