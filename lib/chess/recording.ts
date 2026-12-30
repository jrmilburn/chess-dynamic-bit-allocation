import { Chess } from "chess.js";
import type { Game, Mapping, Recording, Turn } from "./types";

// Each invocation owns its own board and history. Retaining the history lets
// chess.js detect repetitions and the fifty-move rule, even on forced lines.
export class Recorder {
  board = new Chess();
  turns: Turn[] = [];
  games: Game[] = [];
  length = 0;
  private gameStart = 0;
  private ply = 0;

  play(mapping: Mapping, choice: Mapping["selected"][number]) {
    const { before, after } = this.board.move(choice.san, { strict: true });
    this.length += mapping.capacity;
    this.turns.push({
      ...mapping,
      ...choice,
      before,
      after,
      number: this.turns.length + 1,
      game: this.games.length + 1,
      ply: ++this.ply,
      usefulTotal: this.length,
      padding: 0,
    });
  }

  finishGame() {
    const board = this.board;
    const result = board.isCheckmate()
      ? board.turn() === "w"
        ? "0-1"
        : "1-0"
      : board.isDraw()
        ? "1/2-1/2"
        : "*";
    board.setHeader("Event", "Pawn Drive");
    board.setHeader("Result", result);
    this.games.push({
      pgn: board.pgn({ maxWidth: 78 }),
      result,
      usefulBits: this.length - this.gameStart,
    });
    this.gameStart = this.length;
    this.ply = 0;
    this.board = new Chess();
  }

  recording(binary: string): Recording {
    const padding = this.length - binary.length;
    // Only the last data-bearing ply can contain padding. A forced reply
    // after it would keep the same useful bit count.
    if (padding) {
      const last = this.turns.findLast((turn) => turn.capacity > 0)!;
      last.padding = padding;
      this.games[last.game - 1].usefulBits -= padding;
      for (const turn of this.turns.slice(last.number - 1))
        turn.usefulTotal -= padding;
    }
    return {
      turns: this.turns,
      games: this.games,
      byteCount: binary.length / 8,
      binary,
      padding,
    };
  }
}
