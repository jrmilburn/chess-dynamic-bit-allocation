"use client";

import { useEffect, useRef, useState } from "react";
import { Keyboard, MonitorPlay } from "lucide-react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { Board } from "@/components/chess-board";
import { InputPanel } from "@/components/input-panel";
import { Results } from "@/components/results";
import { Controls, useKeys, usePlayback } from "@/components/playback";
import { Presentation } from "@/components/presentation";
import type { Recording, Job } from "@/lib/chess/types";

function Header({ present }: { present: () => void }) {
  return (
    <header className="flex items-center justify-between">
      <h1 className="flex items-center">
        <img src="/icon.svg" width="30" height="30" alt="" />
        Pawn Drive
      </h1>
      <div className="flex items-center gap-4">
        <button className="present-link" onClick={present}>
          <MonitorPlay size={17} />
          Presentation<kbd>P</kbd>
        </button>
        <button
          aria-label="Keyboard shortcuts"
          className="icon"
          popoverTarget="shortcuts"
        >
          <Keyboard size={19} />
        </button>
        <div popover="auto" id="shortcuts">
          <h2>Keyboard shortcuts</h2>
          {[
            ["Presentation", "P"],
            ["Play or pause", "Space"],
            ["Previous or next", "← →"],
            ["Restart", "R"],
            ["Presentation views", "1 – 4"],
            ["Exit presentation", "Esc"],
          ].map(([label, key]) => (
            <div key={label} className="flex justify-between items-center">
              {label}
              <kbd>{key}</kbd>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  const [mode, setMode] = useState<Job["mode"]>("encode");
  const [rec, setRec] = useState<Recording>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [view, setView] = useState(0);
  const reduced = useReducedMotion();
  const worker = useRef<Worker | null>(null);
  const player = usePlayback(rec?.turns.length ?? 0, speed);
  useEffect(() => {
    if (reduced) setSpeed(Infinity);
  }, [reduced]);
  useEffect(() => () => worker.current?.terminate(), []);
  function present(n: number) {
    if (player.playing) player.toggle();
    setView(n);
  }
  useKeys(player, present, 0, !view);
  function reset() {
    worker.current?.terminate();
    worker.current = null;
    setBusy(false);
    setError("");
    setRec(undefined);
    player.seek(0);
  }
  function run(job: Job) {
    reset();
    setBusy(true);
    const task = new Worker(
      new URL("../lib/chess/worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.current = task;
    function finish() {
      task.terminate();
      worker.current = null;
      setBusy(false);
    }
    task.onmessage = ({
      data,
    }: {
      data: { recording?: Recording; error?: string };
    }) => {
      if (worker.current !== task) return;
      finish();
      if (data.recording) {
        setRec(data.recording);
        player.start(data.recording.turns.length);
      } else setError(data.error ?? "Unable to process the input.");
    };
    task.onerror = () => {
      if (worker.current !== task) return;
      finish();
      setError("Processing failed. Reload and try again.");
    };
    task.postMessage(job);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div hidden={!!view}>
        <Header present={() => present(1)} />
        <main className="workspace">
          <section className="board-side">
            <Board interactive turns={rec?.turns ?? []} player={player} />
            <Controls player={player} speed={speed} setSpeed={setSpeed} />
          </section>
          <section className="panel">
            <div className="switch flex">
              <span className="selected" />
              {(["encode", "decode"] as const).map((m) => (
                <button
                  aria-pressed={m === mode}
                  key={m}
                  onClick={() => {
                    if (m !== mode) {
                      reset();
                      setMode(m);
                    }
                  }}
                >
                  <span className="relative capitalize">{m}</span>
                </button>
              ))}
            </div>
            <InputPanel
              key={mode}
              mode={mode}
              run={run}
              reset={reset}
              busy={busy}
              compact={!!rec}
              error={error}
              fail={setError}
            />
            {rec && (
              <Results
                rec={rec}
                player={player}
                decode={mode === "decode"}
                fail={setError}
              />
            )}
          </section>
        </main>
      </div>
      {!!view && (
        <Presentation key={view} view={view} change={setView} recording={rec} />
      )}
    </MotionConfig>
  );
}
