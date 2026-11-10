// Herdr Valley's shared kit: the two palettes, the wooden and parchment frames,
// the villagers, and the friendship rules. Every role of the mod draws with it.

import { div, image } from "gpui-kit";
import { h_flex } from "gpui-base";
import { settings, shared, spaces, agents } from "herdr";

export const ASSETS = "mods/herdr-valley";
export const FONT = "Pixelify Sans";

// ---- colours: day is wood and parchment, night is indigo and lantern yellow

const DAY = {
  ink: "#4a1f0c", wood: "#c7773a", woodHi: "#e6a25a", woodLo: "#9a5424",
  parch: "#fbdc9c", parchHi: "#fff0c4", parchLo: "#e3b56b",
  text: "#5a1e0e", dim: "#9a6a45", onWood: "#fff0c4",
  ok: "#4f9a2e", warn: "#c98a10", bad: "#c8402c", glow: "#c8402c", sky: "#9fd3e6",
};
const NIGHT = {
  ink: "#0d0a1f", wood: "#3a3166", woodHi: "#5a4e92", woodLo: "#251e48",
  parch: "#2c2553", parchHi: "#40377a", parchLo: "#1b1738",
  text: "#eadfff", dim: "#8a7fb8", onWood: "#eadfff",
  ok: "#8fe0a0", warn: "#ffcf5a", bad: "#ff8a8a", glow: "#ffcf5a", sky: "#3a3166",
};

export function isNight() {
  return Boolean(settings()?.dark);
}

/** The palette for the appearance now. `palette(false)` is always the day one. */
export function palette(night = isNight()) {
  return night ? NIGHT : DAY;
}

// ---- frames

/** A bevelled box: ink outline, a light top-left edge and a dark bottom-right edge.
 *  It stretches to fill its place. `fit: true` wraps its content instead, for
 *  floating blocks, which are sized by what they hold (a stretching box there
 *  collapses to nothing). */
export function frame(content, o = {}) {
  const P = o.P ?? palette();
  const bg = o.bg ?? P.parch, hi = o.hi ?? P.parchHi, lo = o.lo ?? P.parchLo;
  if (o.fit) {
    const inside = div().border_t(2).border_l(2).border_color(hi).child(content);
    return div().border(3).border_color(o.ink ?? P.ink).child(div().border_r(2).border_b(2).border_color(lo).bg(bg).child(inside));
  }
  const inner = div().flex().flex_col().flex_1().min_w(0).min_h(0).border_t(2).border_l(2).border_color(hi).child(content);
  const mid = div().flex().flex_col().flex_1().min_w(0).min_h(0).border_r(2).border_b(2).border_color(lo).bg(bg).child(inner);
  return div().flex().flex_col().min_w(0).min_h(0).border(3).border_color(o.ink ?? P.ink).child(mid);
}

/** A small parchment plaque sitting on wood, for the clock and the buttons. */
export function plaque(content, o = {}) {
  return frame(h_flex().px(8).h(o.h ?? 22).gap(8).items_center().child(content), o).flex_none();
}

/** The root of every role: the pixel font, a size and a text colour. */
export function root(el, P = palette()) {
  return el.font_family(FONT).text_size(13).text_color(P.text);
}

export function sprite(name, w, h = w) {
  return image(`${ASSETS}/img/${name}.svg`).w(w).h(h).flex_none();
}

/** A press on a control inside a window_drag bar belongs to the control. */
export function own(el) {
  return el.on_mouse_down("left", (_e, cx) => cx.stop_propagation());
}

// ---- villagers

export const VILLAGERS = ["Maple", "Juniper", "Basil", "Clover", "Hazel", "Rowan", "Sorrel", "Fern", "Briar", "Alder", "Poppy", "Linden"];

/** Which villager an agent is. Terminal addresses count up in base 36 (t9,
 *  ta ... tz, t10), with a "machine/" prefix on other machines, so the number
 *  after the t picks one of the twelve and neighbours get different villagers. */
export function villagerOf(address) {
  const id = String(address ?? "").split("/").pop().replace(/^t/, "");
  const n = parseInt(id, 36);
  return (Number.isFinite(n) ? n : 0) % VILLAGERS.length;
}

/** A villager's portrait in a small ink frame. `glow`: they are the one talking. */
export function portrait(v, size, o = {}) {
  const P = o.P ?? palette();
  return div().flex_none().border(o.border ?? 2).border_color(o.glow ? P.glow : P.ink).bg(P.sky).child(sprite(`face-${v}`, size));
}

// ---- friendship: points per villager, kept in shared state
//
// A villager earns points when its agent finishes a piece of work or when you
// answer it. Each heart costs more than the last: heart n needs n * (n + 1)
// points in total, so 2, 6, 12 ... 110 for all ten.

export const MAX_HEARTS = 10;
export const POINTS = { finished: 2, answered: 1 };

export function heartsFor(points) {
  const p = Math.max(0, Number(points) || 0);
  return Math.min(MAX_HEARTS, Math.floor((Math.sqrt(4 * p + 1) - 1) / 2));
}

export function hearts(count, size, night = isNight()) {
  const row = [];
  for (let i = 0; i < MAX_HEARTS; i++) row.push(sprite(i < count ? "heart" : night ? "heart-empty-night" : "heart-empty", size, Math.round((size * 6) / 7)));
  return h_flex().gap(2).items_center().children(row);
}

// ---- the world, or only the staged part of it
//
// Stage mode is for taking pictures without showing a real workspace. While
// any space is staged, every role shows only the staged spaces and their
// agents, and friendship is kept under separate keys so the real hearts are
// never touched. Nothing here is made up: staged agents are real terminals.
//   herdr-app do herdr-valley.stage     stage or unstage the shown space
//   herdr-app do herdr-valley.seed      give the staged villagers some history
//   herdr-app do herdr-valley.unstage   leave stage mode and forget its hearts

export function staged() {
  const s = shared(KEYS.STAGE);
  return Array.isArray(s) && s.length ? s : null;
}

export function world() {
  const st = staged();
  if (!st) return { spaces: spaces(), agents: agents(), staged: false };
  return { spaces: spaces().filter((s) => st.includes(s.id)), agents: agents().filter((a) => st.includes(a.space)), staged: true };
}

/** A pane's agent, if its program reports a status. */
export function agentOfPane(p) {
  return p && p.status && p.terminal ? { address: p.terminal, status: p.status, program: p.program } : null;
}

export const KEYS = {
  STAGE: "herdr-valley.stage",
  get FRIENDS() { return staged() ? "herdr-valley.stage.friends" : "herdr-valley.friends"; },
  get JOURNAL() { return staged() ? "herdr-valley.stage.journal" : "herdr-valley.journal"; },
};

export function friends() {
  const f = shared(KEYS.FRIENDS);
  return f && typeof f === "object" ? f : {};
}

export function journal() {
  const j = shared(KEYS.JOURNAL);
  return Array.isArray(j) ? j : [];
}

export function clock(at = Date.now()) {
  const d = new Date(at);
  const h = d.getHours(), m = d.getMinutes();
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

export const STATUS_WORD = { working: "working", blocked: "needs you", done: "done", idle: "resting" };
