# Scrambler

A lightweight, self-contained web app for generating line-art Scrabble-style letter tiles for **City Scramble** (Scouts SA Cub activity) workbooks and marketing material.

**Live app:** https://no5tyle.github.io/scrambler/

## Features

- **Line-art tile styles:** Switch between **Flat** (clean rounded outline) and **Beveled** (top-down double-outline wooden tile look), with **Solid white** or **Clear** interior fill.
- **Natural layout jitter:** Adjustable height offset, rotation, tile gap, word gap, and line gap, plus **Flat grid**, **Subtle**, **Natural**, and **Messy** presets.
- **Deterministic seeds:** Share or save a seed string to reproduce an exact layout later, or hit **↻** to re-roll.
- **Filled & Hidden modes:** Toggle globally between showing all letters or hiding them (points always stay visible). Click any individual tile in the preview to reveal or hide it as a clue.
- **Accurate lettering & values:** Standard English letter point values (`A=1` through `Q/Z=10`) with a picker for four bundled open-source fonts (**Montserrat**, **DM Sans**, **Oswald**, **Rubik**).
- **Exports for any workflow:**
  - **SVG (Outlined):** Converts all letters and point digits to `<path>` outlines via `opentype.js`—zero missing-font issues in Canva, Affinity, Illustrator, InDesign, or print shops.
  - **SVG (Editable):** Keeps `<text>` tags so you can edit copy in vector tools.
  - **Transparent PNG:** 2×, 3×, or 4× high-DPI export.
  - **Clipboard copy:** Copy PNG image or outlined SVG markup straight to your clipboard.

## Local Development

No build step required. Because the app loads local `.ttf` fonts via `fetch` for path outlining, serve it over HTTP rather than opening `file://`:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Bundled Assets

- [`opentype.js`](https://github.com/opentypejs/opentype.js) v1.3.4 (MIT) in `vendor/`
- Subsetted static TrueType fonts (`A–Z`, `0–9`) in `fonts/` under the SIL Open Font License:
  - Montserrat (SemiBold)
  - DM Sans (SemiBold)
  - Oswald (Medium)
  - Rubik (SemiBold)
