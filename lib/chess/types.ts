export type Mapping = {
  legal: string[];
  count: number;
  capacity: number;
  selected: { uci: string; san: string; bits: string }[];
};

export type Turn = Mapping & {
  number: number;
  game: number;
  ply: number;
  before: string;
  after: string;
  uci: string;
  san: string;
  bits: string;
  usefulTotal: number;
  padding: number;
};

export type Game = {
  pgn: string;
  usefulBits: number;
  result: string;
};

export type Recording = {
  turns: Turn[];
  games: Game[];
  binary: string;
  byteCount: number;
  padding: number;
};
export type Job =
  { mode: "encode"; input: string } | { mode: "decode"; input: string[] };
