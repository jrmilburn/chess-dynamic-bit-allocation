import { Chess, DEFAULT_POSITION } from "chess.js";
import type { Recording } from "./types";
import { uci } from "./move-mapping";

export function exportPgn(recording: Recording) {
  return recording.games.map((game) => game.pgn).join("\n\n") + "\n";
}

function invalid(): never {
  throw new Error("Invalid PGN. Check the notation and move order.");
}

// chess.js loads one game at a time. Split only at top-level boundaries,
// so a result or header inside a comment or side line cannot start a game.
export function parseGames(input: string): string[][] {
  const games: string[][] = [];
  let main = "";
  let depth = 0;
  let headers = new Map<string, string>();

  function finish() {
    if (!main.trim()) invalid();
    if (
      (headers.has("fen") && headers.get("fen") !== DEFAULT_POSITION) ||
      (headers.get("setup") === "1" && !headers.has("fen")) ||
      !/^(standard|chess|normal)$/i.test(headers.get("variant") ?? "standard")
    ) {
      throw new Error(
        "Only the standard chess starting position is supported.",
      );
    }
    const board = new Chess();
    try {
      board.loadPgn(main.trim(), { strict: true });
    } catch {
      invalid();
    }
    const moves = board.history({ verbose: true }).map(uci);
    if (!moves.length) invalid();
    games.push(moves);
    headers = new Map();
    main = "";
  }

  const token =
    /\{[^}]*\}|;[^\r\n]*|\[\s*(\w+)\s+"((?:[^"\\]|\\.)*)"\s*\]|1\/2-1\/2|1-0|0-1|\*|[\s\S]/gy;
  for (const [part, key, value] of input
    .replace(/^\uFEFF/, "")
    .matchAll(token)) {
    if (part === "{" || part === "}" || part === "[" || part === "]") invalid();
    if (part === "(") depth++;
    else if (part === ")") {
      if (--depth < 0) invalid();
    } else if (depth) continue;
    else if (key) {
      if (main.trim()) finish();
      headers.set(key.toLowerCase(), value);
    } else if (part.startsWith("{") || part.startsWith(";")) main += " ";
    else if (
      part === "*" ||
      part === "1-0" ||
      part === "0-1" ||
      part === "1/2-1/2"
    )
      finish();
    else main += part;
  }
  if (depth) invalid();
  if (main.trim() || headers.size) finish();
  if (!games.length) invalid();
  return games;
}
