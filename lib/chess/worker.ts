import { encode } from "./encoder";
import { decode } from "./decoder";
import type { Job } from "./types";

self.onmessage = ({ data }: MessageEvent<Job>) => {
  try {
    self.postMessage({
      recording:
        data.mode === "encode" ? encode(data.input) : decode(data.input),
    });
  } catch (error) {
    self.postMessage({
      error:
        error instanceof Error ? error.message : "Unable to process the input.",
    });
  }
};
