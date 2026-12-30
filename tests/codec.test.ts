import test from "node:test";
import assert from "node:assert/strict";
import * as fc from "fast-check";
import { Chess, DEFAULT_POSITION } from "chess.js";
import { encode } from "../lib/chess/encoder";
import { decode } from "../lib/chess/decoder";
import { mapPosition, uci } from "../lib/chess/move-mapping";
import { toBinary, readText, unpad } from "../lib/chess/binary";
import { exportPgn } from "../lib/chess/pgn";
import { Recorder } from "../lib/chess/recording";
import type { Recording } from "../lib/chess/types";

function verifyLegal(rec: Recording) {
  const board = new Chess();
  for (const turn of rec.turns) {
    if (turn.ply === 1) board.reset();
    assert.equal(turn.before, board.fen());
    assert.ok(!board.isGameOver());
    const move = board.move(turn.san, { strict: true });
    assert.equal(uci(move), turn.uci);
    assert.equal(move.after, turn.after);
    assert.equal(turn.bits.length, Math.floor(Math.log2(turn.count)));
    assert.equal(turn.selected.length, 2 ** turn.capacity);
  }
}
function roundTrip(message: string) {
  const original = encode(message);
  verifyLegal(original);
  const restored = decode([exportPgn(original)]);
  assert.equal(readText(restored.binary), message);
  assert.deepEqual(restored, original);
  return original;
}

for (const [input, pgn, turns, bytes, total, padding] of [
  ["A", "1. e4 Nh6 *", 2, 1, 8, 0],
  [
    "All good!",
    "1. e4 Nh6 2. Bb5 f5 3. Bc4 Na6 4. Qg4 Nxg4 5. c3 Ne5 6. d3 Ng4 7. Na3 fxe4 8. Be6 Nxf2 9. Bg8 *",
    17,
    9,
    74,
    2,
  ],
  ["Joe", "1. e4 d5 2. Bb5+ Bd7 3. e5 g6 4. Na3 *", 7, 3, 28, 4],
] as const)
  test(input, () => {
    const result = roundTrip(input);
    assert.equal(
      result.games[0].pgn.split("\n\n")[1].replace(/\s+/g, " "),
      pgn,
    );
    assert.equal(result.turns.length, turns);
    assert.equal(result.byteCount, bytes);
    assert.equal(result.binary.length, bytes * 8);
    assert.equal(result.turns.at(-1)?.usefulTotal, bytes * 8);
    assert.equal(
      result.turns.reduce((sum, t) => sum + t.capacity, 0),
      total,
    );
    assert.equal(result.padding, padding);
    assert.deepEqual(encode(input), result);
  });

test("descending UCI, complementary slots and promotions", () => {
  const start = mapPosition(new Chess());
  assert.equal(toBinary("A"), "01000001");
  assert.deepEqual(start.legal, [...start.legal].sort().reverse());
  assert.deepEqual(
    start.selected.map((m) => parseInt(m.bits, 2)),
    [0, 15, 1, 14, 2, 13, 3, 12, 4, 11, 5, 10, 6, 9, 7, 8],
  );
  const promo = mapPosition(new Chess("8/6P1/8/2k5/8/8/8/2K5 w - - 0 1"));
  assert.deepEqual(promo.legal.slice(0, 4), [
    "g7g8r",
    "g7g8q",
    "g7g8n",
    "g7g8b",
  ]);
});

test("capacity changes after every ply, including reduced choices in check", () => {
  const { turns } = encode("Joe");
  assert.deepEqual(
    turns.map((t) => t.capacity),
    [4, 4, 4, 2, 5, 4, 5],
  );
  assert.equal(turns[3].count, 5);
  assert.equal(turns[4].count, 35);
  assert.equal(turns.at(-1)?.bits, "10000");
});

test("repetition splits a byte across games, individual PGNs recover in order", () => {
  const text = "\0".repeat(7) + "XYZ";
  const rec = roundTrip(text);
  assert.equal(rec.games[0].usefulBits, 52);
  assert.equal(rec.games[0].result, "1/2-1/2");
  assert.equal(readText(decode(rec.games.map((g) => g.pgn)).binary), text);
  assert.equal(
    rec.turns.filter((t) => t.game === 2)[0].before,
    DEFAULT_POSITION,
  );
});

test("zero-bit forced reply, mate, then a fresh board with no intermediate padding", () => {
  const rec = roundTrip("Chess is fun! ".repeat(11));
  const forced = rec.turns.find((t) => t.count === 1)!;
  assert.equal(forced.bits, "");
  assert.equal(forced.usefulTotal, rec.turns[forced.number - 2].usefulTotal);
  assert.equal(rec.games[0].result, "1-0");
  assert.match(rec.games[0].pgn, /#\s+1-0$/);
  assert.equal(rec.games[0].usefulBits % 8, 7);
  assert.ok(rec.turns.every((t) => t.game !== 1 || !t.padding));
});

test("stalemate and insufficient material end a game as a draw", () => {
  for (const fen of [
    "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1",
    "7k/8/6K1/8/8/8/8/8 w - - 0 1",
  ]) {
    const rec = new Recorder();
    rec.board.load(fen);
    assert.ok(rec.board.isGameOver());
    rec.finishGame();
    assert.equal(rec.games[0].result, "1/2-1/2");
    assert.equal(rec.board.fen(), DEFAULT_POSITION);
  }
});

test("Unicode, leading BOM, complete zero bytes, spaces, line breaks", () => {
  for (const msg of [
    "Hello world",
    "\uFEFF\0🙂\n日本語 é e\u0301!\0\0",
    "   ",
    "\0",
  ])
    roundTrip(msg);
  const bits = toBinary("♟️");
  assert.equal(readText(bits.slice(0, 16), true), "");
  assert.equal(readText(bits.slice(0, 24), true), "♟");
});

test("only mainline moves supply data", () => {
  const annotated =
    '[Event "Completely unrelated"]\n[Site "1-0"]\n\n1. e4! $1 { [%clk 0:09:51] * } (1. d4 d5 (1... e5) 2. c4) 1... Nh6?! ; time\n *';
  for (const file of [annotated, "1. e4 Nh6", "1.e4 {a} {b} Nh6 *"]) {
    assert.equal(readText(decode([file]).binary), "A");
  }
});

test("rejects empty, invalid, unsupported and unassigned moves", () => {
  assert.throws(() => encode(""));
  for (const pgn of [
    "",
    "*",
    "1. e5",
    "1. e4",
    "e4 (c5",
    "1. e4 Nh6 * junk",
    "e4 {",
    "1. e4 -- *",
  ]) {
    assert.throws(() => decode([pgn]), pgn);
  }
  assert.throws(
    () =>
      decode(['[SetUp "1"]\n[FEN "7k/8/8/8/8/8/8/1K6 w - - 0 1"]\n1. Kc1 *']),
    /standard/,
  );
  assert.throws(() => decode(["1. a3 h5 *"]), /outside/);
  assert.throws(() => decode(["1. h3 h5 *"]), /UTF-8/);
});

test("padding must be all zero and strictly shorter than final group", () => {
  assert.equal(unpad("000000000000", 5), "00000000");
  assert.throws(() => unpad("000000000000", 4), /padding/);
  assert.throws(() => unpad("01000001001", 4), /padding/);
  assert.throws(() => decode(["1. e4 Nh6 2. h3 *"]), /padding/);
});

test("random messages of varying UTF-8 lengths recover from PGN alone", () => {
  fc.assert(
    fc.property(
      fc.string({ unit: "binary", minLength: 1, maxLength: 30 }),
      (msg) => {
        roundTrip(msg);
      },
    ),
    { numRuns: 60 },
  );
});
