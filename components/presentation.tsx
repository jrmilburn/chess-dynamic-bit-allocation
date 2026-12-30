import { useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import { motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
  RotateCcw,
} from "lucide-react";
import { encode } from "@/lib/chess/encoder";
import { mapPosition } from "@/lib/chess/move-mapping";
import { readText } from "@/lib/chess/binary";
import type { Mapping, Recording } from "@/lib/chess/types";
import { Board } from "./chess-board";
import { useKeys, usePlayback } from "./playback";

function Openings({
  mapping,
  filtered,
}: {
  mapping: Mapping;
  filtered: boolean;
}) {
  return (
    <svg
      viewBox="0 0 800 800"
      className="absolute inset-0 size-full pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <marker
          id="tip"
          markerWidth="3"
          markerHeight="3"
          refX="2"
          refY="1.5"
          orient="auto"
        >
          <path d="M0 0L3 1.5 0 3Z" fill="#164932" />
        </marker>
      </defs>
      {mapping.legal.map((uci, i) => {
        const knight = uci[1] === "1";
        const dx = knight ? 0 : uci[3] === "4" ? -25 : 24;
        const x = (uci.charCodeAt(0) - 97) * 100 + 50 + dx;
        // Offset the knight targets to keep them apart from the one-square pawn arrows.
        const end = (uci.charCodeAt(2) - 97) * 100 + 50 + (knight ? -5 : dx);
        const y = 850 - Number(uci[3]) * 100;
        const line = knight
          ? `M${x} 709 Q${(x + end) / 2} 630 ${end} ${y + 7}`
          : `M${x} 617 V${y + 7}`;
        return (
          <motion.path
            key={uci}
            d={line}
            fill="none"
            stroke="#164932"
            strokeWidth={8}
            strokeLinecap="round"
            markerEnd="url(#tip)"
            animate={{
              opacity: filtered && i >= mapping.selected.length ? 0 : 0.88,
            }}
          />
        );
      })}
    </svg>
  );
}

function Grid({ mapping, active }: { mapping: Mapping; active?: string }) {
  const n = mapping.selected.length;
  const cols = n <= 4 ? 2 : n <= 16 ? 4 : n <= 32 ? 6 : n <= 64 ? 8 : 12;
  return (
    <div
      className="mapping"
      style={{
        gridTemplateColumns: `repeat(${cols},1fr)`,
        fontSize: `${Math.min(7, 29 / cols)}cqw`,
      }}
    >
      {mapping.selected.map((item) => (
        <div key={item.uci} className={item.uci === active ? "lit" : ""}>
          <strong>{item.san}</strong>
          <span className="font-mono">{item.bits || "–"}</span>
        </div>
      ))}
    </div>
  );
}

function Letter({
  rec,
  index,
  playing,
}: {
  rec: Recording;
  index: number;
  playing: boolean;
}) {
  const [split, setSplit] = useState(false);
  useEffect(() => {
    if (!index && !playing) setSplit(false);
    if (!playing || index) return;
    const timer = setTimeout(() => setSplit(true), 550);
    return () => clearTimeout(timer);
  }, [index, playing]);
  const separated = split || index > 0;
  const done = index === rec.turns.length;
  return (
    <div className="letter">
      <motion.div
        animate={{
          scale: done ? 1.16 : 1,
          color: done ? "#2a603f" : "#20231f",
        }}
      >
        {readText(rec.binary)}
      </motion.div>
      <motion.div
        className="letter-bits font-mono"
        animate={{ gap: separated ? "0.6em" : "0em" }}
      >
        {rec.turns.map((turn, i) => (
          <motion.span
            key={i}
            animate={{
              backgroundColor:
                separated && index === i ? "#d7ebd3" : "#d7ebd300",
              color: i < index ? "#658064" : "#20231f",
            }}
          >
            {turn.bits}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}

export function Presentation({
  view,
  change,
  recording,
}: {
  view: number;
  change: (n: number) => void;
  recording?: Recording;
}) {
  const rec = useMemo(
    () =>
      view === 2 && recording ? recording : encode(view === 3 ? "A" : "Joe"),
    [view, recording],
  );
  const p = usePlayback(
    view === 1 ? 1 : rec.turns.length,
    1,
    view === 3 ? 2450 : 2000,
  );
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function wake() {
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 2100);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useKeys(p, change, view);
  const current = rec.turns[p.index];
  const mapping = useMemo(
    () =>
      view === 1
        ? rec.turns[0]
        : (current ?? mapPosition(new Chess(rec.turns.at(-1)!.after))),
    [current, view, rec],
  );
  const selected = view === 1 && (p.index > 0 || p.moving);
  return (
    <main className="stage" onPointerMove={wake} onPointerDown={wake}>
      <div className="scene">
        <Board
          turns={view === 1 ? [] : rec.turns}
          player={p}
          highlight={view !== 1}
        >
          {view === 1 && <Openings mapping={mapping} filtered={selected} />}
        </Board>
        <div className="exhibit">
          {view === 1 && (
            <div className="opening-count">
              <strong>
                {selected ? mapping.selected.length : mapping.count}
              </strong>
              {selected ? "selected moves" : "legal moves"}
            </div>
          )}
          {view === 2 && <Grid mapping={mapping} active={current?.uci} />}
          {view === 3 && (
            <Letter rec={rec} index={p.index} playing={p.playing} />
          )}
          {view === 4 && (
            <div className="capacity">
              <div className="formula font-mono">
                floor(log₂({mapping.count}))
              </div>
              <div>
                Legal moves <strong>{mapping.count}</strong>
              </div>
              <div>
                Selected moves <strong>{mapping.selected.length}</strong>
              </div>
              <div>
                Bits available <strong>{mapping.capacity}</strong>
              </div>
            </div>
          )}
        </div>
      </div>
      <nav
        aria-label="Presentation controls"
        className={visible ? "awake" : ""}
      >
        {[1, 2, 3, 4].map((n) => (
          <button
            className="icon"
            key={n}
            aria-label={"View " + n}
            aria-pressed={view === n}
            onClick={() => change(n)}
          >
            {n}
          </button>
        ))}
        <button className="icon" aria-label="Restart" onClick={() => p.seek(0)}>
          <RotateCcw size={16} />
        </button>
        <button
          className="icon"
          aria-label="Previous turn"
          onClick={() => p.seek(p.index - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          className="icon"
          aria-label={p.playing ? "Pause" : "Play"}
          onClick={p.toggle}
        >
          {p.playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button
          className="icon"
          aria-label="Next turn"
          onClick={() => p.seek(p.index + 1)}
        >
          <ChevronRight size={18} />
        </button>
        <button
          className="icon"
          aria-label="Exit presentation"
          onClick={() => change(0)}
        >
          <X size={18} />
        </button>
      </nav>
    </main>
  );
}
