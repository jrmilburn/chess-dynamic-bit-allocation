import type { Chess, Move } from "chess.js";
import type { Mapping } from "./types";

export function uci(move: Pick<Move, "from" | "to" | "promotion">) {
  return move.from + move.to + (move.promotion ?? "");
}

export function mapPosition(board: Chess): Mapping {
  const moves = board
    .moves({ verbose: true })
    .map((move) => ({ uci: uci(move), san: move.san }))
    .sort((a, b) => (a.uci > b.uci ? -1 : a.uci < b.uci ? 1 : 0));
  const count = moves.length;
  const capacity = count ? Math.floor(Math.log2(count)) : 0;
  const size = count ? 2 ** capacity : 0;
  const selected = moves.slice(0, size).map((move, index) => {
    // Even slots count up from zero. Odd slots count down from M - 1.
    const halfIndex = Math.floor(index / 2);
    const value = index % 2 ? size - 1 - halfIndex : halfIndex;
    return {
      ...move,
      bits: capacity ? value.toString(2).padStart(capacity, "0") : "",
    };
  });
  return { legal: moves.map((move) => move.uci), count, capacity, selected };
}
