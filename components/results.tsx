import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { motion } from "motion/react";
import { readText } from "@/lib/chess/binary";
import { exportPgn } from "@/lib/chess/pgn";
import type { Recording } from "@/lib/chess/types";
import type { Playback } from "./playback";

function CopyButton({
  text,
  name,
  fail,
}: {
  text: string;
  name: string;
  fail: (msg: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="icon"
      aria-label={copied ? "Copied" : "Copy " + name}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          fail("Clipboard access is blocked. Check your browser permissions.");
        }
      }}
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
    </button>
  );
}
function download(text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], { type: "application/x-chess-pgn" }),
  );
  link.download = "pawn-drive.pgn";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function Results({
  rec,
  player: p,
  decode,
  fail,
}: {
  rec: Recording;
  player: Playback;
  decode: boolean;
  fail: (msg: string) => void;
}) {
  const binary = useRef<HTMLDivElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const done = p.index === p.total;
  const previous = rec.turns[p.index - 1];
  const text = decode
    ? readText(rec.binary.slice(0, previous?.usefulTotal ?? 0), !done)
    : "";
  const pgn = decode ? "" : exportPgn(rec);
  const visible = decode ? p.index + (done ? 0 : 1) : p.total;
  useEffect(() => {
    const box = binary.current;
    const active = box?.querySelector<HTMLElement>("[data-current=true]");
    if (box)
      box.scrollTop = active
        ? active.offsetTop - box.clientHeight / 2 + active.offsetHeight / 2
        : box.scrollHeight;
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [p.index]);
  return (
    <motion.div
      className="results"
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="result-row">
        <h2>Binary</h2>
        <span className="meta">
          {previous?.usefulTotal ?? 0} / {rec.binary.length} bits
        </span>
      </div>
      <div className="bits font-mono" ref={binary}>
        {rec.turns.slice(0, visible).map((turn, i) => (
          <span
            key={i}
            data-current={i === p.index}
            className={i < p.index ? "past" : ""}
          >
            {turn.bits.slice(0, turn.capacity - turn.padding)}
            {turn.padding > 0 && (
              <span className="padding">{turn.bits.slice(-turn.padding)}</span>
            )}
            {!turn.capacity && "–"}
          </span>
        ))}
      </div>
      <div className="result-row mt-4">
        <h2>{decode ? "Decoded text" : "PGN"}</h2>
        <div className="flex items-center -mr-2">
          {(!decode || done) && (
            <CopyButton
              name={decode ? "text" : "PGN"}
              text={decode ? text : pgn}
              fail={fail}
            />
          )}
          {!decode && (
            <button
              className="icon"
              aria-label="Download PGN"
              onClick={() => download(pgn)}
            >
              <Download size={17} />
            </button>
          )}
        </div>
      </div>
      <div
        ref={output}
        className={decode ? "decoded" : "notation font-mono"}
        aria-label={decode ? "Decoded text" : "Move notation"}
      >
        {decode
          ? text
          : rec.turns.slice(0, p.index).map((t) => (
              <span key={t.number}>
                {t.ply === 1 && t.game > 1 && (
                  <>
                    <span>{rec.games[t.game - 2].result}</span>
                    <br />
                  </>
                )}
                {t.ply % 2 === 1 && (
                  <span className="move-number">{(t.ply + 1) / 2}. </span>
                )}
                <button
                  aria-label={`Turn ${t.number}, ${t.san}`}
                  onClick={() => p.seek(t.number)}
                >
                  {t.san}
                </button>{" "}
              </span>
            ))}
        {!decode && done && rec.games.at(-1)?.result}
      </div>
      <div className="meta summary" role="status">
        {done && (
          <>
            {rec.byteCount} {rec.byteCount === 1 ? "byte" : "bytes"} · {p.total}{" "}
            turns{rec.games.length > 1 && ` · ${rec.games.length} games`}
          </>
        )}
      </div>
    </motion.div>
  );
}
