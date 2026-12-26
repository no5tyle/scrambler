(() => {
  "use strict";

  const TILE_SIZE = 100;

  const POINTS = {
    A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8,
    K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1,
    U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
  };

  const FONTS = {
    montserrat: {
      label: "Montserrat",
      file: "fonts/montserrat-semibold.ttf",
      cssFamily: "TileMontserrat, Montserrat, sans-serif",
      cssWeight: "600",
      letterScale: 0.56,
      pointScale: 0.21,
      pointScaleDouble: 0.175,
    },
    dmsans: {
      label: "DM Sans",
      file: "fonts/dm-sans-semibold.ttf",
      cssFamily: "TileDMSans, 'DM Sans', sans-serif",
      cssWeight: "600",
      letterScale: 0.58,
      pointScale: 0.215,
      pointScaleDouble: 0.18,
    },
    oswald: {
      label: "Oswald",
      file: "fonts/oswald-medium.ttf",
      cssFamily: "TileOswald, Oswald, sans-serif",
      cssWeight: "500",
      letterScale: 0.62,
      pointScale: 0.23,
      pointScaleDouble: 0.195,
    },
    rubik: {
      label: "Rubik",
      file: "fonts/rubik-semibold.ttf",
      cssFamily: "TileRubik, Rubik, sans-serif",
      cssWeight: "600",
      letterScale: 0.56,
      pointScale: 0.21,
      pointScaleDouble: 0.175,
    },
  };

  const PRESETS = {
    flat: { heightJitter: 0, rotationJitter: 0, tileGap: 8, wordGap: 44, lineGap: 20 },
    subtle: { heightJitter: 3, rotationJitter: 1.5, tileGap: 8, wordGap: 44, lineGap: 20 },
    natural: { heightJitter: 8, rotationJitter: 4.5, tileGap: 7, wordGap: 44, lineGap: 22 },
    messy: { heightJitter: 16, rotationJitter: 9.5, tileGap: 5, wordGap: 42, lineGap: 28 },
  };

  const STORAGE_KEY = "scrambler:settings:v1";

  const COLOR_THEMES = {
    classic: { edgeColor: "#111111", textColor: "#111111", fillColor: "#ffffff" },
    wood: { edgeColor: "#8c5a2b", textColor: "#2b1b12", fillColor: "#f5e6c8" },
    inverted: { edgeColor: "#111111", textColor: "#ffffff", fillColor: "#111111" },
    forest: { edgeColor: "#1e5631", textColor: "#1e5631", fillColor: "#eef6f0" },
    blueprint: { edgeColor: "#1b365d", textColor: "#1b365d", fillColor: "#edf3fb" },
  };

  const DEFAULTS = {
    text: "CITY\nSCRAMBLE",
    mode: "filled", // "filled" | "hidden"
    tileStyle: "flat", // "flat" | "beveled"
    interior: "solid", // "solid" | "none"
    fontKey: "montserrat",
    align: "center", // "left" | "center" | "right"
    edgeColor: "#111111",
    textColor: "#111111",
    fillColor: "#ffffff",
    colorTheme: "classic", // theme key or null
    seed: "city-scramble",
    heightJitter: 8,
    rotationJitter: 4.5,
    tileGap: 7,
    wordGap: 44,
    lineGap: 22,
    strokeWidth: 3,
    cornerRadius: 8,
    pngScale: 3,
    backdrop: "checker", // "checker" | "light" | "dark"
    preset: "natural", // preset key or null
    animOrder: "random", // "random" | "ltr"
    animStyle: "pop", // "pop" | "fade"
    animStaggerMs: 160,
    animHoldSec: 2,
    animLoop: true,
    animWidth: 1000,
    animBgMode: "transparent", // "transparent" | "solid"
    animBgColor: "#ffffff",
  };

  const DEFAULT_ACCORDIONS = {
    text: true,
    style: false,
    layout: false,
    animation: false,
    export: true,
  };

  const state = {
    ...DEFAULTS,
    overrides: new Map(), // tileIndex -> boolean (true = show, false = hide)
    accordions: { ...DEFAULT_ACCORDIONS },
  };

  function saveSettings() {
    try {
      const payload = {
        text: state.text,
        mode: state.mode,
        tileStyle: state.tileStyle,
        interior: state.interior,
        fontKey: state.fontKey,
        align: state.align,
        edgeColor: state.edgeColor,
        textColor: state.textColor,
        fillColor: state.fillColor,
        colorTheme: state.colorTheme,
        seed: state.seed,
        heightJitter: state.heightJitter,
        rotationJitter: state.rotationJitter,
        tileGap: state.tileGap,
        wordGap: state.wordGap,
        lineGap: state.lineGap,
        strokeWidth: state.strokeWidth,
        cornerRadius: state.cornerRadius,
        pngScale: state.pngScale,
        backdrop: state.backdrop,
        preset: state.preset,
        animOrder: state.animOrder,
        animStyle: state.animStyle,
        animStaggerMs: state.animStaggerMs,
        animHoldSec: state.animHoldSec,
        animLoop: state.animLoop,
        animWidth: state.animWidth,
        animBgMode: state.animBgMode,
        animBgColor: state.animBgColor,
        overrides: Array.from(state.overrides.entries()),
        accordions: state.accordions,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;

      for (const key of Object.keys(DEFAULTS)) {
        if (key in saved && saved[key] !== undefined) {
          if (key === "fontKey" && !FONTS[saved[key]]) continue;
          state[key] = saved[key];
        }
      }
      // Migrate legacy single-color settings if present
      if (saved.strokeColor && !saved.edgeColor && !saved.textColor) {
        state.edgeColor = saved.strokeColor;
        state.textColor = saved.strokeColor;
        state.colorTheme = null;
      }
      if (state.interior === "white") {
        state.interior = "solid";
      }
      if (state.colorTheme === "scouts") {
        state.colorTheme = null;
      }
      if (Array.isArray(saved.overrides)) {
        state.overrides = new Map(
          saved.overrides.filter(
            (entry) => Array.isArray(entry) && typeof entry[0] === "number" && typeof entry[1] === "boolean"
          )
        );
      }
      if (saved.accordions && typeof saved.accordions === "object") {
        state.accordions = { ...DEFAULT_ACCORDIONS, ...saved.accordions };
      }
    } catch {
      // Ignore corrupted storage
    }
  }

  function syncAllControlsToUI() {
    document.getElementById("text-input").value = state.text;
    document.getElementById("mode-filled").classList.toggle("active", state.mode === "filled");
    document.getElementById("mode-hidden").classList.toggle("active", state.mode === "hidden");

    document.getElementById("style-flat").classList.toggle("active", state.tileStyle === "flat");
    document.getElementById("style-beveled").classList.toggle("active", state.tileStyle === "beveled");

    document.getElementById("fill-solid").classList.toggle("active", state.interior === "solid");
    document.getElementById("fill-none").classList.toggle("active", state.interior === "none");
    document.getElementById("fill-color-wrap").classList.toggle("disabled", state.interior === "none");

    document.getElementById("font-select").value = state.fontKey;
    document.querySelectorAll("[data-align]").forEach((b) =>
      b.classList.toggle("active", b.getAttribute("data-align") === state.align)
    );

    document.getElementById("edge-color").value = state.edgeColor;
    document.getElementById("text-color").value = state.textColor;
    document.getElementById("fill-color").value = state.fillColor;
    document.querySelectorAll("[data-theme]").forEach((t) =>
      t.classList.toggle("active", t.getAttribute("data-theme") === state.colorTheme)
    );

    document.getElementById("seed-input").value = state.seed;
    document.getElementById("png-scale").value = String(state.pngScale);

    document.querySelectorAll("[data-preset]").forEach((b) =>
      b.classList.toggle("active", b.getAttribute("data-preset") === state.preset)
    );

    const canvasWrap = document.getElementById("canvas-wrap");
    canvasWrap.classList.remove("bg-checker", "bg-light", "bg-dark");
    canvasWrap.classList.add(`bg-${state.backdrop}`);
    document.querySelectorAll("[data-bg]").forEach((b) =>
      b.classList.toggle("active", b.getAttribute("data-bg") === state.backdrop)
    );

    document.querySelectorAll("[data-accordion]").forEach((det) => {
      const key = det.getAttribute("data-accordion");
      if (key in state.accordions) {
        det.open = Boolean(state.accordions[key]);
      }
    });

    // Animation controls
    document.getElementById("anim-order-random").classList.toggle("active", state.animOrder === "random");
    document.getElementById("anim-order-ltr").classList.toggle("active", state.animOrder === "ltr");
    document.getElementById("anim-style-pop").classList.toggle("active", state.animStyle === "pop");
    document.getElementById("anim-style-fade").classList.toggle("active", state.animStyle === "fade");
    document.getElementById("anim-stagger").value = String(state.animStaggerMs);
    document.getElementById("anim-stagger-val").textContent = `${(state.animStaggerMs / 1000).toFixed(2)}s`;
    document.getElementById("anim-hold").value = String(state.animHoldSec);
    document.getElementById("anim-hold-val").textContent = `${Number(state.animHoldSec).toFixed(1)}s`;
    document.getElementById("anim-loop-yes").classList.toggle("active", Boolean(state.animLoop));
    document.getElementById("anim-loop-no").classList.toggle("active", !state.animLoop);
    document.getElementById("anim-width").value = String(state.animWidth);
    document.getElementById("anim-bg-transparent").classList.toggle("active", state.animBgMode === "transparent");
    document.getElementById("anim-bg-solid").classList.toggle("active", state.animBgMode === "solid");
    document.getElementById("anim-bg-color").value = state.animBgColor;
    document.getElementById("anim-bg-color-wrap").classList.toggle("disabled", state.animBgMode === "transparent");

    syncSlidersToUI();
  }

  const fontCache = new Map();
  let lastTileCount = 0;

  // Deterministic PRNG from string seed
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  async function loadFont(key) {
    if (fontCache.has(key)) return fontCache.get(key);
    const meta = FONTS[key];
    setFontStatus(`Loading ${meta.label}…`);
    const res = await fetch(meta.file);
    if (!res.ok) throw new Error(`Failed to load ${meta.file}`);
    const buffer = await res.arrayBuffer();
    const font = window.opentype.parse(buffer);
    fontCache.set(key, font);
    setFontStatus("");
    return font;
  }

  function setFontStatus(msg) {
    const el = document.getElementById("font-status");
    const dot = document.getElementById("font-status-dot");
    if (el) {
      el.textContent = msg;
      el.hidden = !msg;
    }
    if (dot) {
      dot.hidden = !msg;
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2000);
  }

  function parseLines(text) {
    const rawLines = text.toUpperCase().split(/\r?\n/);
    const lines = [];
    let tileIndex = 0;

    for (const rawLine of rawLines) {
      const tokens = [];
      const words = rawLine.trim().split(/\s+/).filter(Boolean);
      words.forEach((word, wIdx) => {
        const letters = word.replace(/[^A-Z]/g, "").split("");
        if (!letters.length) return;
        if (tokens.length > 0 && wIdx > 0) {
          tokens.push({ type: "space" });
        }
        for (const ch of letters) {
          tokens.push({
            type: "tile",
            letter: ch,
            points: POINTS[ch] || 0,
            index: tileIndex++,
          });
        }
      });
      if (tokens.length > 0) {
        lines.push(tokens);
      }
    }
    return { lines, totalTiles: tileIndex };
  }

  function isTileVisible(index) {
    if (state.overrides.has(index)) {
      return state.overrides.get(index);
    }
    return state.mode === "filled";
  }

  function computeLayout(text) {
    const { lines, totalTiles } = parseLines(text);
    const rng = mulberry32(hashSeed(String(state.seed || "default")));
    const lineData = [];

    let maxLineWidth = 0;

    for (const tokens of lines) {
      let x = 0;
      const items = [];

      tokens.forEach((tok, idx) => {
        if (tok.type === "space") {
          x += state.wordGap;
          return;
        }
        const prev = tokens[idx - 1];
        if (prev && prev.type === "tile") {
          x += state.tileGap;
        }

        const dy = (rng() * 2 - 1) * state.heightJitter;
        const dx = (rng() * 2 - 1) * Math.min(state.heightJitter * 0.25, 3);
        const rot = (rng() * 2 - 1) * state.rotationJitter;

        items.push({
          ...tok,
          cx: x + TILE_SIZE / 2 + dx,
          cy: TILE_SIZE / 2 + dy,
          rot,
          visible: isTileVisible(tok.index),
        });
        x += TILE_SIZE;
      });

      maxLineWidth = Math.max(maxLineWidth, x);
      lineData.push({ width: x, items });
    }

    const totalHeight =
      lineData.length > 0
        ? lineData.length * TILE_SIZE + (lineData.length - 1) * state.lineGap
        : TILE_SIZE;

    const pad = Math.ceil(
      24 + state.heightJitter + state.strokeWidth + Math.abs(Math.sin((state.rotationJitter * Math.PI) / 180)) * TILE_SIZE * 0.45
    );

    const tiles = [];
    lineData.forEach((line, rowIdx) => {
      let offsetX = 0;
      if (state.align === "center") {
        offsetX = (maxLineWidth - line.width) / 2;
      } else if (state.align === "right") {
        offsetX = maxLineWidth - line.width;
      }
      const offsetY = rowIdx * (TILE_SIZE + state.lineGap);

      for (const item of line.items) {
        tiles.push({
          ...item,
          cx: pad + offsetX + item.cx,
          cy: pad + offsetY + item.cy,
        });
      }
    });

    const width = Math.max(220, Math.ceil(maxLineWidth + pad * 2));
    const height = Math.max(140, Math.ceil(totalHeight + pad * 2));

    return { tiles, totalTiles, width, height };
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function round(n) {
    return Number(n.toFixed(2));
  }

  function buildTileFrameSvg(fill, stroke, sw, r, beveled) {
    const half = TILE_SIZE / 2;
    const x = -half;
    const y = -half;
    const parts = [];

    if (beveled) {
      const inset = 6.5;
      const ir = Math.max(0, r - 2.5);
      const innerSw = Math.max(0.8, sw * 0.55);
      parts.push(
        `<rect class="tile-outer" x="${x}" y="${y}" width="${TILE_SIZE}" height="${TILE_SIZE}" rx="${r}" ry="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`
      );
      parts.push(
        `<rect x="${round(x + inset)}" y="${round(y + inset - 1.5)}" width="${round(TILE_SIZE - inset * 2)}" height="${round(TILE_SIZE - inset * 2)}" rx="${round(ir)}" ry="${round(ir)}" fill="none" stroke="${stroke}" stroke-width="${round(innerSw)}" stroke-linejoin="round" opacity="0.62"/>`
      );
      // Subtle top-down chamfer corner ticks
      const cOff = Math.max(1.5, r * 0.3);
      const corners = [
        [x + cOff, y + cOff, x + inset + cOff * 0.65, y + inset - 1.5 + cOff * 0.65],
        [x + TILE_SIZE - cOff, y + cOff, x + TILE_SIZE - inset - cOff * 0.65, y + inset - 1.5 + cOff * 0.65],
        [x + cOff, y + TILE_SIZE - cOff, x + inset + cOff * 0.65, y + TILE_SIZE - inset - 1.5 - cOff * 0.65],
        [x + TILE_SIZE - cOff, y + TILE_SIZE - cOff, x + TILE_SIZE - inset - cOff * 0.65, y + TILE_SIZE - inset - 1.5 - cOff * 0.65],
      ];
      for (const [x1, y1, x2, y2] of corners) {
        parts.push(
          `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" stroke="${stroke}" stroke-width="${round(innerSw)}" stroke-linecap="round" opacity="0.4"/>`
        );
      }
    } else {
      parts.push(
        `<rect class="tile-outer" x="${x}" y="${y}" width="${TILE_SIZE}" height="${TILE_SIZE}" rx="${r}" ry="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`
      );
    }
    return parts.join("");
  }

  function getGlyphPathD(font, text, size, targetX, targetY, anchor = "center") {
    const rawPath = font.getPath(text, 0, 0, size);
    const bbox = rawPath.getBoundingBox();
    const w = bbox.x2 - bbox.x1;

    let dx = 0;
    if (anchor === "center") {
      dx = targetX - (bbox.x1 + w / 2);
    } else if (anchor === "right") {
      dx = targetX - bbox.x2;
    }

    const shifted = font.getPath(text, dx, targetY, size);
    return shifted.toPathData(2);
  }

  function getCapMetrics(font, size) {
    const p = font.getPath("H", 0, 0, size);
    const b = p.getBoundingBox();
    return {
      capHeight: b.y2 - b.y1,
      top: b.y1,
      bottom: b.y2,
    };
  }

  function buildSvgString({ outlined = true, interactive = false } = {}) {
    const { tiles, totalTiles, width, height } = computeLayout(state.text);
    const meta = FONTS[state.fontKey];
    const font = fontCache.get(state.fontKey);
    const edgeColor = state.edgeColor;
    const textColor = state.textColor;
    const fill = state.interior === "solid" ? state.fillColor : "none";
    const sw = state.strokeWidth;
    const r = state.cornerRadius;
    const beveled = state.tileStyle === "beveled";

    const useOutlined = outlined && !!font;
    let letterBaselineY = 0;
    let pointBaselineY = 0;
    let pointBaselineDoubleY = 0;
    const letterSize = TILE_SIZE * meta.letterScale;
    const pointSize = TILE_SIZE * meta.pointScale;
    const pointSizeDouble = TILE_SIZE * meta.pointScaleDouble;
    const pointInsetRight = beveled ? 36 : 39;
    const pointInsetBottom = beveled ? 34.5 : 37.5;
    const letterCenterShiftY = beveled ? -3.5 : -2;

    if (useOutlined) {
      const lm = getCapMetrics(font, letterSize);
      letterBaselineY = letterCenterShiftY - (lm.top + lm.bottom) / 2;

      const pm = getCapMetrics(font, pointSize);
      pointBaselineY = pointInsetBottom - pm.bottom;

      const pm2 = getCapMetrics(font, pointSizeDouble);
      pointBaselineDoubleY = pointInsetBottom - pm2.bottom;
    }

    const tileGroups = tiles.map((tile) => {
      const attrs = interactive
        ? `class="tile-node" data-tile-index="${tile.index}"`
        : "";
      const transform = `translate(${round(tile.cx)} ${round(tile.cy)}) rotate(${round(tile.rot)})`;
      const frame = buildTileFrameSvg(fill, edgeColor, sw, r, beveled);

      const ptStr = String(tile.points);
      const isDouble = ptStr.length > 1;
      let glyphs = "";

      if (useOutlined) {
        if (tile.visible) {
          const dLetter = getGlyphPathD(
            font,
            tile.letter,
            letterSize,
            isDouble ? -3 : 0,
            letterBaselineY,
            "center"
          );
          glyphs += `<path d="${dLetter}" fill="${textColor}"/>`;
        }
        const dPoint = getGlyphPathD(
          font,
          ptStr,
          isDouble ? pointSizeDouble : pointSize,
          pointInsetRight,
          isDouble ? pointBaselineDoubleY : pointBaselineY,
          "right"
        );
        glyphs += `<path d="${dPoint}" fill="${textColor}"/>`;
      } else {
        const fontFamilyAttr = escapeXml(meta.cssFamily);
        if (tile.visible) {
          glyphs += `<text x="${isDouble ? -3 : 0}" y="${beveled ? -1.5 : 0}" text-anchor="middle" dominant-baseline="central" font-family="${fontFamilyAttr}" font-weight="${meta.cssWeight}" font-size="${round(letterSize)}" fill="${textColor}">${tile.letter}</text>`;
        }
        glyphs += `<text x="${pointInsetRight}" y="${pointInsetBottom}" text-anchor="end" font-family="${fontFamilyAttr}" font-weight="${meta.cssWeight}" font-size="${round(isDouble ? pointSizeDouble : pointSize)}" fill="${textColor}">${ptStr}</text>`;
      }

      const titleTag = interactive
        ? `<title>${tile.letter} (${tile.points} pt${tile.points === 1 ? "" : "s"}) — click to ${tile.visible ? "hide" : "reveal"}</title>`
        : "";

      return `<g ${attrs} transform="${transform}">${titleTag}${frame}${glyphs}</g>`;
    });

    const svg = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
      ...tileGroups,
      `</svg>`,
    ].join("\n");

    return { svg, totalTiles, width, height };
  }

  let previewRafId = null;
  let isEncodingGif = false;

  function easeOutBack(t) {
    const c1 = 1.65;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function buildAnimSchedule(tiles) {
    const order = tiles.map((_, i) => i);
    if (state.animOrder === "random") {
      const rng = mulberry32(hashSeed(`${state.seed || "default"}:reveal`));
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    }
    const startDelay = 0.2;
    const stagger = state.animStaggerMs / 1000;
    const popDur = state.animStyle === "pop" ? 0.26 : 0.22;
    const revealStart = new Array(tiles.length).fill(0);
    order.forEach((tileIdx, step) => {
      revealStart[tileIdx] = startDelay + step * stagger;
    });
    const totalDur = startDelay + Math.max(0, tiles.length - 1) * stagger + popDur + state.animHoldSec;
    return { revealStart, popDur, totalDur };
  }

  function applyTileAnimTransform(el, tile, raw) {
    if (raw <= 0) {
      el.setAttribute("opacity", "0");
      return;
    }
    const p = Math.min(1, raw);
    if (state.animStyle === "pop") {
      const e = easeOutBack(p);
      const op = Math.min(1, raw * 3.2);
      const sc = 0.72 + 0.28 * e;
      const dy = (1 - e) * 16;
      const rotExtra = (1 - e) * ((tile.index % 2 === 0 ? -1 : 1) * 10);
      el.setAttribute("opacity", op.toFixed(3));
      el.setAttribute(
        "transform",
        `translate(${round(tile.cx)} ${round(tile.cy + dy)}) rotate(${round(tile.rot + rotExtra)}) scale(${sc.toFixed(3)})`
      );
    } else {
      const e = easeOutCubic(p);
      const dy = (1 - e) * 12;
      el.setAttribute("opacity", e.toFixed(3));
      el.setAttribute(
        "transform",
        `translate(${round(tile.cx)} ${round(tile.cy + dy)}) rotate(${round(tile.rot)})`
      );
    }
  }

  function stopPreviewAnimation() {
    if (previewRafId !== null) {
      cancelAnimationFrame(previewRafId);
      previewRafId = null;
    }
    const btn = document.getElementById("anim-preview-btn");
    if (btn) btn.textContent = "Preview";
  }

  function previewAnimation() {
    if (previewRafId !== null) {
      stopPreviewAnimation();
      render();
      return;
    }
    const { tiles } = computeLayout(state.text);
    if (!tiles.length) return;
    const container = document.getElementById("preview-container");
    const svgEl = container.querySelector("svg");
    if (!svgEl) return;
    const tileEls = Array.from(svgEl.querySelectorAll(".tile-node"));
    if (tileEls.length !== tiles.length) return;

    const { revealStart, popDur, totalDur } = buildAnimSchedule(tiles);
    const activeDur = totalDur - state.animHoldSec + 0.3;
    const startTs = performance.now();
    const btn = document.getElementById("anim-preview-btn");
    if (btn) btn.textContent = "Stop";

    function tick(now) {
      const sec = (now - startTs) / 1000;
      for (let i = 0; i < tiles.length; i++) {
        applyTileAnimTransform(tileEls[i], tiles[i], (sec - revealStart[i]) / popDur);
      }
      if (sec < activeDur) {
        previewRafId = requestAnimationFrame(tick);
      } else {
        stopPreviewAnimation();
        // Reset tiles cleanly to final state
        for (let i = 0; i < tiles.length; i++) {
          applyTileAnimTransform(tileEls[i], tiles[i], 1);
        }
      }
    }
    previewRafId = requestAnimationFrame(tick);
  }

  async function renderSvgToCanvas(svgStr, ctx, outW, outH, bgMode, bgColor) {
    const img = new Image();
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    try {
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });
      if (bgMode === "solid") {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, outW, outH);
      } else {
        ctx.clearRect(0, 0, outW, outH);
      }
      ctx.drawImage(img, 0, 0, outW, outH);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function exportGif() {
    if (isEncodingGif || !lastTileCount) return;
    isEncodingGif = true;
    const dlBtn = document.getElementById("dl-gif");
    const origLabel = dlBtn.textContent;
    dlBtn.disabled = true;
    dlBtn.textContent = "Preparing…";

    try {
      const { GIFEncoder, quantize, applyPalette } = await import("./vendor/gifenc.esm.js");
      const { svg: baseSvg, width: svgW, height: svgH } = buildSvgString({ outlined: true, interactive: false });
      const { tiles } = computeLayout(state.text);
      const { revealStart, popDur, totalDur } = buildAnimSchedule(tiles);

      // Parse base SVG once into a detached SVG DOM node so we can update transforms cheaply
      const parser = new DOMParser();
      const doc = parser.parseFromString(baseSvg, "image/svg+xml");
      const svgRoot = doc.documentElement;
      const gNodes = Array.from(svgRoot.children).filter((n) => n.tagName.toLowerCase() === "g");
      const serializer = new XMLSerializer();

      const outW = state.animWidth;
      const outH = Math.max(120, Math.round((svgH / svgW) * outW));
      const fps = 20;
      const delayMs = Math.round(1000 / fps);
      const activeDur = totalDur - state.animHoldSec;
      const activeFrames = Math.ceil(activeDur * fps);
      const holdDelayMs = Math.max(delayMs, Math.round(state.animHoldSec * 1000));

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      const gif = GIFEncoder();
      const transparent = state.animBgMode === "transparent";
      const totalSteps = activeFrames + 1;

      for (let f = 0; f <= activeFrames; f++) {
        const isLastHold = f === activeFrames;
        const sec = isLastHold ? activeDur + 0.01 : f / fps;

        for (let i = 0; i < tiles.length; i++) {
          applyTileAnimTransform(gNodes[i], tiles[i], isLastHold ? 1 : (sec - revealStart[i]) / popDur);
        }

        const frameSvg = serializer.serializeToString(svgRoot);
        await renderSvgToCanvas(frameSvg, ctx, outW, outH, state.animBgMode, state.animBgColor);
        const rgba = ctx.getImageData(0, 0, outW, outH).data;
        const frameDelay = isLastHold ? holdDelayMs : delayMs;

        if (transparent) {
          let palette = quantize(rgba, 64, {
            format: "rgba4444",
            oneBitAlpha: true,
            clearAlpha: true,
            clearAlphaThreshold: 127,
          });
          if (palette.length < 2) {
            palette = [[0, 0, 0, 0], [0, 0, 0, 255]];
          }
          const index = applyPalette(rgba, palette, "rgba4444");
          const tIdx = palette.findIndex((c) => c[3] === 0);
          gif.writeFrame(index, outW, outH, {
            palette,
            delay: frameDelay,
            transparent: tIdx >= 0,
            transparentIndex: Math.max(0, tIdx),
            dispose: 2,
            repeat: state.animLoop ? 0 : -1,
          });
        } else {
          const palette = quantize(rgba, 64, { format: "rgb565" });
          const index = applyPalette(rgba, palette, "rgb565");
          gif.writeFrame(index, outW, outH, {
            palette,
            delay: frameDelay,
            repeat: state.animLoop ? 0 : -1,
          });
        }

        const pct = Math.round(((f + 1) / totalSteps) * 100);
        dlBtn.textContent = `Encoding ${pct}%`;
        if (f % 3 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      gif.finish();
      const blob = new Blob([gif.bytesView()], { type: "image/gif" });
      triggerDownload(blob, getExportFilename("gif"));
      showToast(`Downloaded GIF (${Math.round(blob.size / 1024)} KB)`);
    } catch (err) {
      console.error(err);
      showToast("GIF export failed — check console");
    } finally {
      isEncodingGif = false;
      dlBtn.disabled = false;
      dlBtn.textContent = origLabel;
    }
  }

  function render() {
    stopPreviewAnimation();
    const container = document.getElementById("preview-container");
    const { svg, totalTiles } = buildSvgString({ outlined: true, interactive: true });
    container.innerHTML = svg;

    lastTileCount = totalTiles;
    const countEl = document.getElementById("tile-count");
    if (countEl) {
      countEl.textContent = `${totalTiles} tile${totalTiles === 1 ? "" : "s"}`;
    }

    const resetBtn = document.getElementById("reset-overrides");
    const statusEl = document.getElementById("override-status");
    const hasOverrides = state.overrides.size > 0;
    if (resetBtn) resetBtn.hidden = !hasOverrides;
    if (statusEl) {
      statusEl.textContent = hasOverrides
        ? `${state.overrides.size} custom clue${state.overrides.size === 1 ? "" : "s"} toggled. Click tiles to change.`
        : "Click any tile in the preview to toggle its letter as a clue.";
    }

    saveSettings();

    // Bind click handler on each tile for clue toggling
    container.querySelectorAll(".tile-node").forEach((node) => {
      node.addEventListener("click", () => {
        const idx = Number(node.getAttribute("data-tile-index"));
        const currentlyVisible = isTileVisible(idx);
        const defaultVisible = state.mode === "filled";
        const next = !currentlyVisible;
        if (next === defaultVisible) {
          state.overrides.delete(idx);
        } else {
          state.overrides.set(idx, next);
        }
        render();
      });
    });
  }

  function getExportFilename(ext, suffix = "") {
    const slug = (state.text || "scrambler")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "scrambler";
    const modeTag = state.mode === "hidden" ? "-blank" : "";
    return `${slug}${modeTag}${suffix}.${ext}`;
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function renderPngBlob(scale) {
    const { svg, width, height } = buildSvgString({ outlined: true, interactive: false });
    const img = new Image();
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    try {
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      return await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function syncSlidersToUI() {
    const map = [
      ["height-jitter", state.heightJitter, ""],
      ["rotation-jitter", state.rotationJitter, "°"],
      ["tile-gap", state.tileGap, ""],
      ["word-gap", state.wordGap, ""],
      ["line-gap", state.lineGap, ""],
      ["stroke-width", state.strokeWidth, ""],
      ["corner-radius", state.cornerRadius, ""],
    ];
    for (const [id, val, suffix] of map) {
      const input = document.getElementById(id);
      const out = document.getElementById(`${id}-val`);
      if (input) input.value = val;
      if (out) out.textContent = `${val}${suffix}`;
    }
  }

  function clearActivePreset() {
    state.preset = null;
    document.querySelectorAll("[data-preset]").forEach((b) => b.classList.remove("active"));
  }

  function bindUI() {
    const textInput = document.getElementById("text-input");
    textInput.addEventListener("input", () => {
      state.text = textInput.value;
      render();
    });

    // Mode filled / hidden
    const btnFilled = document.getElementById("mode-filled");
    const btnHidden = document.getElementById("mode-hidden");
    btnFilled.addEventListener("click", () => {
      state.mode = "filled";
      state.overrides.clear();
      btnFilled.classList.add("active");
      btnHidden.classList.remove("active");
      render();
    });
    btnHidden.addEventListener("click", () => {
      state.mode = "hidden";
      state.overrides.clear();
      btnHidden.classList.add("active");
      btnFilled.classList.remove("active");
      render();
    });

    document.getElementById("reset-overrides").addEventListener("click", () => {
      state.overrides.clear();
      render();
    });

    // Presets
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-preset");
        const p = PRESETS[key];
        if (!p) return;
        state.preset = key;
        Object.assign(state, p);
        syncSlidersToUI();
        document.querySelectorAll("[data-preset]").forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    // Style flat / beveled
    const sFlat = document.getElementById("style-flat");
    const sBev = document.getElementById("style-beveled");
    sFlat.addEventListener("click", () => {
      state.tileStyle = "flat";
      sFlat.classList.add("active");
      sBev.classList.remove("active");
      render();
    });
    sBev.addEventListener("click", () => {
      state.tileStyle = "beveled";
      sBev.classList.add("active");
      sFlat.classList.remove("active");
      render();
    });

    // Interior fill
    const fSolid = document.getElementById("fill-solid");
    const fNone = document.getElementById("fill-none");
    const fColorWrap = document.getElementById("fill-color-wrap");
    fSolid.addEventListener("click", () => {
      state.interior = "solid";
      fSolid.classList.add("active");
      fNone.classList.remove("active");
      fColorWrap.classList.remove("disabled");
      render();
    });
    fNone.addEventListener("click", () => {
      state.interior = "none";
      fNone.classList.add("active");
      fSolid.classList.remove("active");
      fColorWrap.classList.add("disabled");
      render();
    });

    // Font picker
    document.getElementById("font-select").addEventListener("change", async (e) => {
      state.fontKey = e.target.value;
      try {
        await loadFont(state.fontKey);
      } catch (err) {
        setFontStatus("Font load failed");
        console.error(err);
      }
      render();
    });

    // Alignment
    document.querySelectorAll("[data-align]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.align = btn.getAttribute("data-align");
        document.querySelectorAll("[data-align]").forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    });

    // Color themes & individual edge/text/fill pickers
    const edgeInput = document.getElementById("edge-color");
    const textInputColor = document.getElementById("text-color");
    const fillInput = document.getElementById("fill-color");

    function clearActiveColorTheme() {
      state.colorTheme = null;
      document.querySelectorAll("[data-theme]").forEach((t) => t.classList.remove("active"));
    }

    document.querySelectorAll("[data-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-theme");
        const theme = COLOR_THEMES[key];
        if (!theme) return;
        state.colorTheme = key;
        Object.assign(state, theme);
        edgeInput.value = state.edgeColor;
        textInputColor.value = state.textColor;
        fillInput.value = state.fillColor;
        if (state.interior === "none") {
          state.interior = "solid";
          fSolid.classList.add("active");
          fNone.classList.remove("active");
          fColorWrap.classList.remove("disabled");
        }
        document.querySelectorAll("[data-theme]").forEach((t) => t.classList.toggle("active", t === btn));
        render();
      });
    });

    edgeInput.addEventListener("input", () => {
      state.edgeColor = edgeInput.value;
      clearActiveColorTheme();
      render();
    });
    textInputColor.addEventListener("input", () => {
      state.textColor = textInputColor.value;
      clearActiveColorTheme();
      render();
    });
    fillInput.addEventListener("input", () => {
      state.fillColor = fillInput.value;
      clearActiveColorTheme();
      render();
    });

    // Seed & reroll
    const seedInput = document.getElementById("seed-input");
    seedInput.addEventListener("input", () => {
      state.seed = seedInput.value;
      render();
    });
    document.getElementById("reroll-btn").addEventListener("click", () => {
      const nextSeed = Math.random().toString(36).slice(2, 8);
      state.seed = nextSeed;
      seedInput.value = nextSeed;
      render();
    });

    // Sliders
    const sliderBindings = [
      ["height-jitter", "heightJitter", "", true],
      ["rotation-jitter", "rotationJitter", "°", true],
      ["tile-gap", "tileGap", "", true],
      ["word-gap", "wordGap", "", true],
      ["line-gap", "lineGap", "", true],
      ["stroke-width", "strokeWidth", "", false],
      ["corner-radius", "cornerRadius", "", false],
    ];
    for (const [id, prop, suffix, resetsPreset] of sliderBindings) {
      const el = document.getElementById(id);
      const out = document.getElementById(`${id}-val`);
      el.addEventListener("input", () => {
        state[prop] = Number(el.value);
        out.textContent = `${state[prop]}${suffix}`;
        if (resetsPreset) clearActivePreset();
        render();
      });
    }

    // PNG scale
    document.getElementById("png-scale").addEventListener("change", (e) => {
      state.pngScale = Number(e.target.value);
      saveSettings();
    });

    // Preview background toggle
    const canvasWrap = document.getElementById("canvas-wrap");
    document.querySelectorAll("[data-bg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bg = btn.getAttribute("data-bg");
        state.backdrop = bg;
        canvasWrap.classList.remove("bg-checker", "bg-light", "bg-dark");
        canvasWrap.classList.add(`bg-${bg}`);
        document.querySelectorAll("[data-bg]").forEach((b) => b.classList.toggle("active", b === btn));
        saveSettings();
      });
    });

    // Persist accordion open/closed states
    document.querySelectorAll("[data-accordion]").forEach((det) => {
      det.addEventListener("toggle", () => {
        const key = det.getAttribute("data-accordion");
        state.accordions[key] = det.open;
        saveSettings();
      });
    });

    // Reset all settings
    document.getElementById("reset-settings").addEventListener("click", async () => {
      Object.assign(state, DEFAULTS);
      state.overrides.clear();
      state.accordions = { ...DEFAULT_ACCORDIONS };
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      syncAllControlsToUI();
      try {
        await loadFont(state.fontKey);
      } catch (err) {
        console.error(err);
      }
      render();
      showToast("Reset to default settings");
    });

    // Animation controls
    const aoRand = document.getElementById("anim-order-random");
    const aoLtr = document.getElementById("anim-order-ltr");
    aoRand.addEventListener("click", () => {
      state.animOrder = "random";
      aoRand.classList.add("active");
      aoLtr.classList.remove("active");
      saveSettings();
    });
    aoLtr.addEventListener("click", () => {
      state.animOrder = "ltr";
      aoLtr.classList.add("active");
      aoRand.classList.remove("active");
      saveSettings();
    });

    const asPop = document.getElementById("anim-style-pop");
    const asFade = document.getElementById("anim-style-fade");
    asPop.addEventListener("click", () => {
      state.animStyle = "pop";
      asPop.classList.add("active");
      asFade.classList.remove("active");
      saveSettings();
    });
    asFade.addEventListener("click", () => {
      state.animStyle = "fade";
      asFade.classList.add("active");
      asPop.classList.remove("active");
      saveSettings();
    });

    const animStagger = document.getElementById("anim-stagger");
    const animStaggerVal = document.getElementById("anim-stagger-val");
    animStagger.addEventListener("input", () => {
      state.animStaggerMs = Number(animStagger.value);
      animStaggerVal.textContent = `${(state.animStaggerMs / 1000).toFixed(2)}s`;
      saveSettings();
    });

    const animHold = document.getElementById("anim-hold");
    const animHoldVal = document.getElementById("anim-hold-val");
    animHold.addEventListener("input", () => {
      state.animHoldSec = Number(animHold.value);
      animHoldVal.textContent = `${state.animHoldSec.toFixed(1)}s`;
      saveSettings();
    });

    const alYes = document.getElementById("anim-loop-yes");
    const alNo = document.getElementById("anim-loop-no");
    alYes.addEventListener("click", () => {
      state.animLoop = true;
      alYes.classList.add("active");
      alNo.classList.remove("active");
      saveSettings();
    });
    alNo.addEventListener("click", () => {
      state.animLoop = false;
      alNo.classList.add("active");
      alYes.classList.remove("active");
      saveSettings();
    });

    document.getElementById("anim-width").addEventListener("change", (e) => {
      state.animWidth = Number(e.target.value);
      saveSettings();
    });

    const abTrans = document.getElementById("anim-bg-transparent");
    const abSolid = document.getElementById("anim-bg-solid");
    const abColorWrap = document.getElementById("anim-bg-color-wrap");
    abTrans.addEventListener("click", () => {
      state.animBgMode = "transparent";
      abTrans.classList.add("active");
      abSolid.classList.remove("active");
      abColorWrap.classList.add("disabled");
      saveSettings();
    });
    abSolid.addEventListener("click", () => {
      state.animBgMode = "solid";
      abSolid.classList.add("active");
      abTrans.classList.remove("active");
      abColorWrap.classList.remove("disabled");
      saveSettings();
    });

    document.getElementById("anim-bg-color").addEventListener("input", (e) => {
      state.animBgColor = e.target.value;
      saveSettings();
    });

    document.getElementById("anim-preview-btn").addEventListener("click", previewAnimation);
    document.getElementById("dl-gif").addEventListener("click", exportGif);

    // Exports
    document.getElementById("dl-svg-outlined").addEventListener("click", () => {
      if (!lastTileCount) return;
      const { svg } = buildSvgString({ outlined: true, interactive: false });
      triggerDownload(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), getExportFilename("svg"));
      showToast("Downloaded outlined SVG");
    });

    document.getElementById("dl-svg-text").addEventListener("click", () => {
      if (!lastTileCount) return;
      const { svg } = buildSvgString({ outlined: false, interactive: false });
      triggerDownload(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), getExportFilename("svg", "-editable"));
      showToast("Downloaded editable SVG");
    });

    document.getElementById("dl-png").addEventListener("click", async () => {
      if (!lastTileCount) return;
      const blob = await renderPngBlob(state.pngScale);
      if (blob) {
        triggerDownload(blob, getExportFilename("png", `@${state.pngScale}x`));
        showToast(`Downloaded ${state.pngScale}× transparent PNG`);
      }
    });

    document.getElementById("copy-png").addEventListener("click", async () => {
      if (!lastTileCount) return;
      try {
        const blob = await renderPngBlob(state.pngScale);
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        showToast("Copied PNG to clipboard");
      } catch (err) {
        console.error(err);
        showToast("Clipboard image copy not supported here");
      }
    });

    document.getElementById("copy-svg").addEventListener("click", async () => {
      if (!lastTileCount) return;
      try {
        const { svg } = buildSvgString({ outlined: true, interactive: false });
        await navigator.clipboard.writeText(svg);
        showToast("Copied outlined SVG markup");
      } catch (err) {
        console.error(err);
        showToast("Could not copy SVG markup");
      }
    });
  }

  async function init() {
    loadSettings();
    bindUI();
    syncAllControlsToUI();
    render();
    try {
      await loadFont(state.fontKey);
      render();
    } catch (err) {
      setFontStatus("Using fallback font");
      console.error(err);
    }
  }

  init();
})();
