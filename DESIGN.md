---
name: Pawn Drive
description: A compact chess utility for tracing text through legal moves.
colors:
  paper: "#fafaf8"
  surface: "#ffffff"
  ink: "#20221f"
  muted: "#696d66"
  line: "#e0e1db"
  accent: "#356043"
  sage: "#829b7b"
  cream: "#f3f0dc"
  current: "#d7ebd3"
  current-ink: "#204b2f"
  hover: "#363a34"
  track: "#edeee9"
  error: "#983e2f"
typography:
  title:
    fontFamily: "Geist, sans-serif"
    fontSize: "21px"
    fontWeight: 640
    letterSpacing: "-0.04em"
  message:
    fontFamily: "Geist, sans-serif"
    fontSize: "17px"
    lineHeight: 1.6
    letterSpacing: "-0.01em"
  heading:
    fontFamily: "Geist, sans-serif"
    fontSize: "15px"
    fontWeight: 570
    letterSpacing: "-0.015em"
  action:
    fontFamily: "Geist, sans-serif"
    fontSize: "15px"
    fontWeight: 520
    letterSpacing: "-0.01em"
  binary:
    fontFamily: "Geist Mono, monospace"
    fontSize: "15px"
    lineHeight: "25px"
  notation:
    fontFamily: "Geist Mono, monospace"
    fontSize: "14px"
    lineHeight: "26px"
  decoded:
    fontFamily: "Geist, sans-serif"
    fontSize: "clamp(23px, 2vw, 32px)"
    fontWeight: 530
    letterSpacing: "-0.03em"
rounded:
  bit: "4px"
  icon: "6px"
  action: "8px"
  board: "9px"
  editor: "10px"
  circle: "50%"
spacing:
  inset: "4px"
  small: "6px"
  controls: "12px"
  section: "22px"
  gutter: "clamp(42px, 6vw, 104px)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    width: "100%"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.hover}"
  button-play:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.circle}"
    size: "42px"
  button-icon:
    rounded: "{rounded.icon}"
    size: "34px"
  button-inline:
    textColor: "{colors.muted}"
    height: "25px"
  button-presentation:
    padding: "7px 9px"
    rounded: "7px"
  editor:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.editor}"
    typography: "{typography.message}"
    padding: "18px 19px 10px"
  mode-switch:
    backgroundColor: "{colors.track}"
    rounded: "{rounded.board}"
    padding: "{spacing.inset}"
  binary-current:
    backgroundColor: "{colors.current}"
    textColor: "{colors.current-ink}"
    typography: "{typography.binary}"
    rounded: "{rounded.bit}"
    padding: "0 3px"
  stage-nav:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.editor}"
    padding: "{spacing.inset}"
---

# Pawn Drive

## Overview

**Creative North Star: "The chessboard"**

The board is the largest field of color. A small pawn beside the wordmark repeats the shape of a piece on the board.

The editor and playback controls sit directly on warm white. In presentation mode the editor gives way to a single explanation that changes with the position.

**Key Characteristics:**
- Sage and cream squares with traditional pieces
- Compact controls and unboxed results
- Synchronized highlights for moves and bits

## Colors

Use ink for text, primary actions and Play. Muted gray carries counts and secondary actions. Green marks focus and interactive notation. Errors appear in brick red below the action.

**Highlighting the current turn.** Pair dark green text with a pale green fill on the active bit group or mapping cell. On the board, distinguish the origin and destination with two yellow-green squares.

## Typography

Geist carries messages, labels and controls. Use Geist Mono for bits, PGN, formulas and keyboard hints. Give counts tabular figures. Decoded text grows beyond the section headings and wraps at the panel edge. Presentation type scales with its own column.

## Layout

Center the square board and playback on the left and a 360–472px editor column on the right. The board scales with both viewport dimensions up to 640px. At 860px wide or less, or an aspect ratio of 9:10 or narrower, stack the board above the editor in a centered column up to 560px wide.

For square recordings, keep the board and explanation side by side. At 4:5 or narrower, stack them with a 4svh gap. Keep the whole scene inside one viewport.

## Elevation & Depth

Leave the board and editor flat. A small shadow lifts the selected mode. Broader shadows separate the shortcut popover and floating presentation controls from the work underneath.

## Shapes

Clip only the outer corners of the board. Use softly rounded rectangles for controls and fields, a circle for Play and small dots for legal destinations.

## Components

- **Mode switch** slides a white selection between two equal options.
- **Editor** uses a thin border that turns green on focus or file drag. It contracts when results appear.
- **Playback** centers Play between step buttons below a thin progress track. Keyboard focus outlines buttons in green.
- **Results** group bits by turn, underline padding with dots and reveal complete decoded characters as bytes arrive.
- **Presentation** fades controls out after inactivity and brings them back on pointer activity or keyboard focus.

## Do's and Don'ts

- Do keep the current bit group visible as the output scrolls.
- Do preserve the board's square proportions at every size.
- Don't wrap individual results in raised cards.
- Don't leave playback controls over a recording while idle.
