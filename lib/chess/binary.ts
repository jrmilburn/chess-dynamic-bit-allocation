export function toBinary(text: string) {
  return Array.from(new TextEncoder().encode(text), (byte) =>
    byte.toString(2).padStart(8, "0"),
  ).join("");
}

export function bytesFromBits(bits: string) {
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  }
  return bytes;
}

// Streaming holds back an incomplete code point during playback. Preserve an
// initial U+FEFF as message content, even though it can also denote a BOM.
export function readText(bits: string, partial = false) {
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
      bytesFromBits(bits),
      { stream: partial },
    );
  } catch {
    throw new Error("These moves do not encode valid UTF-8.");
  }
}

export function unpad(bits: string, lastCapacity: number) {
  const padding = bits.length % 8;
  if (bits.length < 8) throw new Error("The moves contain no complete byte.");
  if (padding >= lastCapacity || !bits.endsWith("0".repeat(padding))) {
    throw new Error("Invalid padding. Check the moves and game order.");
  }
  return bits.slice(0, bits.length - padding);
}
