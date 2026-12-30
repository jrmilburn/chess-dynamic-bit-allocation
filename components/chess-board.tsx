import { useMemo, useState } from "react";
import { Chess, DEFAULT_POSITION } from "chess.js";
import { Chessboard } from "react-chessboard";
import type { Turn } from "@/lib/chess/types";
import type { Playback } from "./playback";

export function Board({
  turns,
  player: p,
  children,
  highlight = true,
  interactive = false,
}: {
  turns: Turn[];
  player: Playback;
  children?: React.ReactNode;
  highlight?: boolean;
  interactive?: boolean;
}) {
  const current = turns[p.index];
  const previous = turns[p.index - 1];
  const position =
    (p.moving ? current?.after : current?.before) ??
    previous?.after ??
    DEFAULT_POSITION;
  const [focus, setFocus] = useState<{ position: string; square: string }>();
  const square =
    focus?.position === position && !p.playing ? focus.square : undefined;
  const moves = useMemo(
    () =>
      square
        ? new Chess(position)
            .moves({ verbose: true })
            .filter((m) => m.from === square)
        : [],
    [position, square],
  );
  const styles: Record<string, React.CSSProperties> = {};
  const marked = (p.playing || p.moving ? current : previous)?.uci;
  if (highlight && marked) {
    styles[marked.slice(0, 2)] = { backgroundColor: "#c2cf81" };
    styles[marked.slice(2, 4)] = { backgroundColor: "#d6e68d" };
  }
  if (square) styles[square] = { backgroundColor: "#d0de91" };
  function choose(target: string) {
    if (!interactive || p.playing) return;
    if (square && current?.uci.startsWith(square + target)) p.seek(p.index + 1);
    setFocus(
      square === target || moves.some((m) => m.to === target)
        ? undefined
        : { position, square: target },
    );
  }
  return (
    <div
      className={`board ${interactive ? "interactive" : ""}`}
      aria-label="Chessboard"
    >
      <Chessboard
        options={{
          id: "pawn-drive",
          position,
          animationDurationInMs: p.animationMs,
          showAnimations: p.animationMs > 0,
          allowDrawingArrows: false,
          allowDragging: false,
          lightSquareStyle: { backgroundColor: "#f3f0dc" },
          darkSquareStyle: { backgroundColor: "#829b7b" },
          darkSquareNotationStyle: {
            color: "#162919",
            fontWeight: 550,
            fontSize: "2.1cqw",
          },
          lightSquareNotationStyle: {
            color: "#3e553a",
            fontWeight: 550,
            fontSize: "2.1cqw",
          },
          alphaNotationStyle: { right: "0.45cqw", bottom: "0.15cqw" },
          numericNotationStyle: { left: "0.45cqw", top: "0.15cqw" },
          squareStyles: styles,
          onSquareClick: ({ square }) => choose(square),
        }}
      />
      {Array.from(new Set(moves.map((m) => m.to))).map((to) => (
        <i
          key={to}
          className="legal-dot"
          style={{
            left: (to.charCodeAt(0) - 97 + 0.5) * 12.5 + "%",
            top: (8.5 - Number(to[1])) * 12.5 + "%",
          }}
        />
      ))}
      {children}
    </div>
  );
}
