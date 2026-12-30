import { readText, unpad } from "./binary";
import { mapPosition } from "./move-mapping";
import { parseGames } from "./pgn";
import { Recorder } from "./recording";

export function decode(files: string[]) {
  const rec = new Recorder();
  let bits = "";
  let lastCapacity = 0;
  if (!files.length) throw new Error("Paste or upload a PGN.");
  for (const file of files) {
    for (const moves of parseGames(file)) {
      for (const move of moves) {
        if (rec.board.isGameOver())
          throw new Error("This PGN continues after the game ended.");
        const map = mapPosition(rec.board);
        const entry = map.selected.find((item) => item.uci === move);
        if (!entry)
          throw new Error(
            `Move ${move} is outside the binary mapping at turn ${rec.turns.length + 1}.`,
          );
        bits += entry.bits;
        if (map.capacity) lastCapacity = map.capacity;
        rec.play(map, entry);
      }
      rec.finishGame();
    }
  }
  const binary = unpad(bits, lastCapacity);
  readText(binary); // Validate the entire stream before playback.
  return rec.recording(binary);
}
