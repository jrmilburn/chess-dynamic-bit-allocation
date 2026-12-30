import { toBinary } from "./binary";
import { mapPosition } from "./move-mapping";
import { Recorder } from "./recording";

export function encode(text: string) {
  const binary = toBinary(text);
  if (!binary) throw new Error("Enter some text to encode.");
  const rec = new Recorder();
  while (rec.length < binary.length) {
    const map = mapPosition(rec.board);
    const next = binary.slice(rec.length, rec.length + map.capacity);
    // A forced move selects the empty string and leaves the cursor in place.
    const bits = next.padEnd(map.capacity, "0");
    const choice = map.selected.find((entry) => entry.bits === bits);
    if (!choice) throw new Error("No move available for this group.");
    rec.play(map, choice);
    if (rec.board.isGameOver() || rec.length >= binary.length) rec.finishGame();
  }
  return rec.recording(binary);
}
