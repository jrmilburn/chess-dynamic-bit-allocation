# Pawn Drive

Encode UTF-8 text as standard chess games and recover it from their mainline moves. The app runs locally in the browser. It does not contact Chess.com or store your message.

## Run locally

Use Node.js 22 or 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For recording, build once and serve the static export at http://localhost:3188.

```sh
npm run build
npm start
```

## Recording

1. Enter text and click **Encode**. Download or copy the entire PGN as soon as playback begins.
2. Optionally import the file into an analysis tool by hand. Keep the mainline moves and game order intact.
3. Open a fresh tab, choose **Decode**, paste the PGN or drop files into the editor. Arrange multiple files with the arrows, then click **Decode**. Use **Instant** to skip playback.
4. Press **P** outside a text field to present. Use a portrait or square browser window. Move the pointer or tap to show controls, then leave it still to hide them.

| Key | Action |
| --- | --- |
| P / Esc | Toggle presentation / exit |
| Space | Play or pause |
| ← / → | Step one turn |
| R | Return to start |
| 1 | Opening moves. Step to filter the 20 legal moves down to the 16 mapped moves. |
| 2 | Current game's mapping, or Joe when there is no recording |
| 3 | Letter A. Press Space to start. |
| 4 | Capacity through the game for Joe. Step three times for 5 legal moves, then once more for 35. |

## Format

Each ply uses the largest power-of-two subset of legal moves sorted by descending UCI. Binary values alternate between the low and high ends. A forced move carries no bits. Ended games restart at the next bit. Only the final incomplete group is zero-padded.

The decoder rebuilds each mapping from a fresh board and joins the games before validating padding and UTF-8. There is no checksum or encryption. Some changes to moves or game order can produce different valid text without an error. Anyone with the moves can read the message.

## Verification

```sh
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:browser
```

The browser suite serves the static export automatically. Set CHROMIUM_PATH to use an existing local Chromium executable.
