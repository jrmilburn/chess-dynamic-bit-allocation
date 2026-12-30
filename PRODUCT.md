# Pawn Drive

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Next.js App Router, TypeScript, Tailwind CSS, chess.js, react-chessboard, Motion and Lucide. All data processing happens in the browser.

## Users
A developer recording an educational Instagram video, and viewers following how chess moves carry data.

## Product Purpose
Encode UTF-8 into legal chess games, export a PGN, then recover the same text from the moves alone after a reset.

## Operating Context
Desktop and mobile, with square and portrait presentation playback. The user manually transfers analysis games to and from Chess.com.

## Capabilities and Constraints
Use position-dependent capacity, descending ASCII UCI order and alternating low and high binary values. Handle multiple ordered games, validate padding and UTF-8. No storage, accounts or live game access.

## Brand Commitments
A minimal Pawn Drive utility with a pawn mark, Geist, traditional pieces and a muted green and cream board. Linear, Vercel and Apple are references.

## Evidence on Hand
Supplied reference games for A, All good! and Joe.

## Product Principles
- Show the actual computation.
- Keep the board primary.
- Reveal decoded characters only as their bytes arrive.
