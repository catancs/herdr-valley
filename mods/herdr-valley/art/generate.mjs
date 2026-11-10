// Draws every sprite of Herdr Valley as an SVG made of 1x1 rects, plus the
// layout's settings preview. All art is original. Run from the repo root:
//   node mods/herdr-valley/art/generate.mjs

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const img = join(here, "..", "img");
const layouts = join(here, "..", "..", "..", "layouts");
mkdirSync(img, { recursive: true });

function sprite(grid, pal) {
  const w = grid[0].length, h = grid.length;
  let rects = "";
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = pal[row[x]];
      if (c) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 8}" height="${h * 8}" shape-rendering="crispEdges">${rects}</svg>\n`;
}

const save = (name, svg) => writeFileSync(join(img, name), svg);

// ---- villagers: two haircuts, twelve colourings

const SHORT = ["..hhhhhh..", ".hhhhhhhh.", ".hhsssshh.", ".hssssssh.", ".ssessess.", ".ssssssss.", "..ssmmss..", "...ssss...", ".cccccccc.", "cccccccccc"];
const LONG = ["..hhhhhh..", ".hhhhhhhh.", "hhhsssshhh", "hhsssssshh", "hssessessh", "hssssssssh", "h.ssmmss.h", "h..ssss..h", ".cccccccc.", "cccccccccc"];

// [hair, shirt, skin]
export const CAST = [
  ["#8a3b1c", "#3f7fd1", "#f6c79a"],
  ["#e8c84a", "#c8402c", "#f6c79a"],
  ["#b9a6e8", "#4f9a2e", "#e9b48a"],
  ["#2f2f2f", "#d98a2b", "#c98d62"],
  ["#c8402c", "#2a9d96", "#f6c79a"],
  ["#6b4a2b", "#a653b3", "#e9b48a"],
  ["#f2f2f2", "#5a4e92", "#c98d62"],
  ["#3f7d22", "#e0a020", "#f6c79a"],
  ["#d98a2b", "#2f63b0", "#8d5a3a"],
  ["#1f3b6b", "#e2607a", "#f6c79a"],
  ["#a8700c", "#7a4a2a", "#e9b48a"],
  ["#5a1e0e", "#8fd45e", "#8d5a3a"],
];

CAST.forEach(([h, c, s], i) => {
  save(`face-${i}.svg`, sprite(i % 2 ? LONG : SHORT, { h, c, s, e: "#2a1608", m: "#b04a3a" }));
});

// ---- small things

const HEART = [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."];
save("heart.svg", sprite(HEART, { r: "#e2452f" }));
save("heart-empty.svg", sprite([".oo.oo.", "o..o..o", "o.....o", ".o...o.", "..o.o..", "...o..."], { o: "#9a6a45" }));
save("heart-empty-night.svg", sprite([".oo.oo.", "o..o..o", "o.....o", ".o...o.", "..o.o..", "...o..."], { o: "#8a7fb8" }));

const soil = { g: "#4fb23a", b: "#5a3413" };
save("seed.svg", sprite(["........", "........", "........", "........", "........", "...g....", "..bbbb..", ".bbbbbb."], soil));
save("sprout.svg", sprite(["........", "........", "...g.g..", "....g...", "....g...", "...ggg..", "..bbbb..", ".bbbbbb."], soil));
save("star.svg", sprite(["..Y..", "..Y..", "YYYYY", "..Y..", "..Y.."], { Y: "#ffd24a" }));
save("bang.svg", sprite([".rr.", ".rr.", ".rr.", ".rr.", "....", ".rr."], { r: "#e2452f" }));
save("sun.svg", sprite(["...Y...", ".Y.Y.Y.", "..YYY..", "YYYYYYY", "..YYY..", ".Y.Y.Y.", "...Y..."], { Y: "#d9780f" }));
const MOON = ["..WWW..", ".WW....", "WW.....", "WW.....", "WW.....", ".WW..W.", "..WWW.."];
save("moon.svg", sprite(MOON, { W: "#ffe9a8" }));
save("moon-day.svg", sprite(MOON, { W: "#5a4e92" }));

// ---- the picture Settings shows for the layout

const P = { ink: "#4a1f0c", wood: "#c7773a", lo: "#9a5424", parch: "#fbdc9c", term: "#fdf0cf", text: "#5a1e0e", red: "#e2452f", green: "#4f9a2e" };
const r = (x, y, w, h, fill, stroke) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ""}/>`;
let p = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" shape-rendering="crispEdges">`;
p += r(0, 0, 320, 200, P.wood);
p += r(6, 22, 70, 172, P.parch, P.ink);
for (let i = 0; i < 4; i++) p += r(12, 34 + i * 22, 14, 14, ["#3f7fd1", "#c8402c", "#4f9a2e", "#d98a2b"][i]) + r(30, 37 + i * 22, 36, 3, P.text) + r(30, 44 + i * 22, 24, 2, P.lo);
p += r(84, 8, 44, 16, P.parch, P.ink) + r(132, 8, 44, 16, P.lo, P.ink) + r(180, 8, 44, 16, P.lo, P.ink);
p += r(268, 6, 46, 16, P.parch, P.ink);
p += r(84, 24, 88, 170, P.term, P.ink) + r(84, 24, 88, 10, P.lo, P.ink);
p += r(178, 24, 62, 170, P.term, P.ink) + r(178, 24, 62, 10, P.lo, P.ink);
for (let i = 0; i < 6; i++) p += r(90, 42 + i * 9, 30 + ((i * 17) % 40), 3, i % 3 === 1 ? P.green : P.text);
for (let i = 0; i < 3; i++) p += r(184, 42 + i * 9, 20 + ((i * 13) % 26), 3, P.text);
p += r(246, 24, 68, 170, P.parch, P.ink);
for (let i = 0; i < 3; i++) { p += r(252, 34 + i * 24, 12, 12, ["#c8402c", "#3f7fd1", "#4f9a2e"][i]); for (let k = 0; k < 5 - i; k++) p += r(268 + k * 8, 39 + i * 24, 5, 5, P.red); }
p += r(96, 150, 134, 36, P.parch, P.ink) + r(202, 156, 22, 22, "#9fd3e6", P.ink) + r(104, 158, 80, 3, P.text) + r(104, 166, 56, 3, P.text) + r(104, 175, 30, 3, P.red);
p += `</svg>\n`;
writeFileSync(join(layouts, "herdr-valley.svg"), p);

console.log(`wrote ${CAST.length} faces, 10 sprites and the layout preview`);
