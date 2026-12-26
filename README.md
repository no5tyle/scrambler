# Scrambler

A lightweight web app for generating line-art Scrabble-style letter tiles, static graphics, and animated GIF headers.

**Live app:** https://no5tyle.github.io/scrambler/

## Features

- **Tile styles & colors:** Flat or beveled line-art tiles, solid or clear interiors, 5 presets (**Classic**, **Wood**, **Dark**, **Forest**, **Blue**), and individual edge/text/fill color pickers.
- **Natural layout jitter:** Deterministic seeds, re-roll button, 4 presets (**Flat grid**, **Subtle**, **Natural**, **Messy**), multi-line wrapping, and alignment controls.
- **Filled & hidden modes:** Show all letters or hide them (points always stay visible). Click any tile to toggle it as a clue.
- **Fonts:** Four bundled open-source fonts (**Montserrat**, **DM Sans**, **Oswald**, **Rubik**) with standard English letter values (`A=1` through `Q/Z=10`).
- **Exports:** Outlined `<path>` SVG, editable `<text>` SVG, transparent PNG (2×–4×), clipboard copy (PNG or SVG), and **animated GIF** export with live preview (random or left-to-right reveal, pop/fade, clear or solid background).
- **Persistent settings:** Collapsible accordions and all settings save automatically to `localStorage`.

## Local Development

No build step required—serve over HTTP so local fonts load for path outlining:

```bash
python3 -m http.server 8000
```

## Bundled Assets

- [`opentype.js`](https://github.com/opentypejs/opentype.js) v1.3.4 (MIT) in `vendor/`
- [`gifenc`](https://github.com/mattdesl/gifenc) v1.0.3 (MIT) in `vendor/`
- Subsetted static TrueType fonts (`A–Z`, `0–9`) in `fonts/` (SIL Open Font License): Montserrat, DM Sans, Oswald, Rubik
