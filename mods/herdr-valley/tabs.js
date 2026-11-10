// The bar over the panes: tabs as hanging signs, the side panel's buttons and
// the clock plaque. This copy is always on screen, so it also keeps the
// friendship score: it watches the agents and writes points and journal lines.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { spaces, panes, run, openOverlay, window, layout, settings, shared, setShared, nextCommand } from "herdr";
import { palette, root, frame, sprite, own, world, staged, clock, villagerOf, isNight, POINTS, KEYS } from "./kit.js";

const DAYS = ["Sun.", "Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat."];
const JOURNAL_MAX = 30;

function find(node, id) {
  if (node?.id === id) return node;
  for (const child of node?.children ?? []) {
    const found = find(child, id);
    if (found) return found;
  }
  return null;
}

export default class Tabs {
  init(_p, cx) {
    this.seen = {};
    cx.timer.every(1500, () => this.observe());
    cx.timer.every(20000, (cx) => cx.notify());
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        this.command(c);
        cx.notify();
      }
    });
  }

  // Stage mode, for pictures (see kit.js).
  command(c) {
    const now = staged() ?? [];
    if (c === "stage") {
      const id = spaces().find((s) => s.active)?.id;
      if (id) setShared(KEYS.STAGE, now.includes(id) ? now.filter((x) => x !== id) : [...now, id]);
    } else if (c === "unstage") {
      if (now.length) { setShared(KEYS.FRIENDS, {}); setShared(KEYS.JOURNAL, []); }
      setShared(KEYS.STAGE, []);
    } else if (c === "seed" && now.length) {
      // Some history for the staged villagers, so a picture shows hearts.
      const list = world().agents, points = {}, lines = [], at = Date.now();
      list.forEach((a, i) => {
        const v = villagerOf(a.address);
        points[v] = [14, 7, 3, 2][i] ?? 0;
        if (i < 4) lines.push({ at: at - [2, 9, 31, 48][i] * 60000, v, kind: a.status === "blocked" ? "asked" : i === 2 ? "answered" : "finished", where: a.tab_name });
      });
      setShared(KEYS.FRIENDS, points);
      setShared(KEYS.JOURNAL, lines);
    } else return;
    this.seen = {};
  }

  // Friendship: finishing work earns points, answering a question earns a
  // point, and every change of note goes in the journal.
  observe() {
    const stored = shared(KEYS.FRIENDS), storedJournal = shared(KEYS.JOURNAL);
    const points = stored && typeof stored === "object" ? { ...stored } : {};
    const lines = Array.isArray(storedJournal) ? [...storedJournal] : [];
    const live = new Set();
    let changed = false;
    const note = (a, kind, gain) => {
      const v = villagerOf(a.address);
      if (gain) points[v] = (Number(points[v]) || 0) + gain;
      lines.unshift({ at: Date.now(), v, kind, where: /^\d+$/.test(a.tab_name) ? a.space_name : a.tab_name });
      changed = true;
    };
    for (const a of world().agents) {
      live.add(a.address);
      const was = this.seen[a.address], now = a.status;
      this.seen[a.address] = now;
      if (!was || was === now) continue;
      if (was === "working" && (now === "done" || now === "idle")) note(a, "finished", POINTS.finished);
      else if (now === "blocked") note(a, "asked", 0);
      else if (was === "blocked") note(a, "answered", POINTS.answered);
    }
    for (const k of Object.keys(this.seen)) if (!live.has(k)) delete this.seen[k];
    if (!changed) return;
    setShared(KEYS.FRIENDS, points);
    setShared(KEYS.JOURNAL, lines.slice(0, JOURNAL_MAX));
  }

  sign(P, w, c) {
    const program = panes().find((p) => p.tab === c.id && p.program?.agent)?.program ?? panes().find((p) => p.tab === c.id)?.program;
    const name = c.named === false ? (program?.name ?? "Terminal") : c.name;
    return h_flex().id(`sign-${c.id}`).h(31).px(10).gap(6).items_center().flex_none()
      .border_t(3).border_l(3).border_r(3).border_color(P.ink)
      .bg(c.active ? P.parch : P.woodLo).text_color(c.active ? P.text : P.onWood)
      .on_mouse_down("left", (e, cx) => { cx.stop_propagation(); if (e.click_count === 2) run("tab.rename", { id: c.id }); })
      .on_click(() => run("tab.select", { id: c.id }))
      .on_mouse_down("right", (_e, cx) => {
        cx.stop_propagation();
        openOverlay({ mod: "menu", kind: "popup", width: 200, props: { tab: "tab", target: { id: c.id, space: w.spaces.find((s) => s.active)?.id } } });
      })
      .child(div().max_w(170).truncate().font_weight(c.active ? 700 : 400).child(c.zoomed ? `${name} Z` : name))
      .when(c.status === "working", (el) => el.child(div().w(14).flex_none().font_weight(700).frames([".", "..", "..."], 320)))
      .when(c.status === "blocked", (el) => el.child(sprite("bang", 6, 9)))
      .when(c.status === "done", (el) => el.child(sprite("star", 10)))
      .when(c.active, (el) => el.child(div().id(`sign-x-${c.id}`).px(2).text_color(P.dim)
        .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
        .on_click((_e, cx) => { cx.stop_propagation(); run("tab.close", { id: c.id }); }).child("x")));
  }

  panelButton(P, id, label, icon, panel, body) {
    const on = Boolean(panel && !panel.hidden && body?.active === id);
    const content = h_flex().px(7).h(20).gap(5).items_center().text_size(12)
      .when(Boolean(icon), (el) => el.child(sprite(icon, 9, 8))).child(label);
    return own(frame(content, { P, bg: on ? P.parchLo : P.parch }).id(`panel-${id}`).flex_none())
      .on_click(() => {
        if (on) run("layout.hide", { id: "panel" });
        else { run("layout.select", { stack: "panel-body", child: id }); run("layout.show", { id: "panel" }); }
      });
  }

  windowButton(P, id, label, command) {
    return own(div().id(id).w(24).h(24).flex_none().flex().items_center().justify_center().text_color(P.onWood)
      .hover((s) => s.bg(P.woodLo))).on_click(() => run(command)).child(label);
  }

  render() {
    const P = palette();
    const w = world();
    const space = w.spaces.find((s) => s.active);
    const tree = layout(), sidebar = find(tree, "sidebar"), panel = find(tree, "panel"), body = find(tree, "panel-body");
    const win = window();
    const zoom = Number(settings()?.zoom) || 1;
    // With the sidebar hidden on macOS the signs start after the window buttons.
    const lights = win?.platform === "macos" && win.titlebar === "none" && !win.fullscreen && sidebar?.hidden;
    const now = new Date();
    const hour = now.getHours();
    const late = hour >= 23 || hour < 5;
    const time = h_flex().gap(8).items_center().text_size(12)
      .child(sprite(hour >= 6 && hour < 19 ? "sun" : isNight() ? "moon" : "moon-day", 12))
      .child(`${DAYS[now.getDay()]} ${now.getDate()}`)
      .child(clock(now.getTime()))
      .when(late, (el) => el.child(div().font_weight(700).text_color(P.warn).child("getting late")));
    return root(h_flex().size_full().min_w(0).bg(P.wood).pl(lights ? 80 / zoom : 8).pr(8).gap(6).items_end(), P)
      .child(h_flex().id("sign-scroll").flex_1().min_w(0).gap(4).items_end().overflow_x_scrollbar()
        .children((space?.tabs ?? []).map((c) => this.sign(P, w, c)))
        .child(own(div().id("sign-new").h(31).px(9).flex().items_center().flex_none()
          .border_t(3).border_l(3).border_r(3).border_color(P.ink).bg(P.woodLo).text_color(P.onWood).font_weight(700))
          .on_click(() => openOverlay({ mod: "new-menu", kind: "popup", width: 250, height: 512 })).child("+")))
      .child(h_flex().h_full().gap(6).items_center().flex_none()
        .child(this.panelButton(P, "friends", "Friends", "heart", panel, body))
        .child(this.panelButton(P, "files", "Files", null, panel, body))
        .child(this.panelButton(P, "changes", "Changes", null, panel, body))
        .child(frame(h_flex().px(8).h(20).items_center().child(time), { P }).flex_none())
        .when(Boolean(win?.buttons), (el) => el
          .child(this.windowButton(P, "win-min", "-", "window.minimize"))
          .child(this.windowButton(P, "win-max", "o", "window.maximize"))
          .child(this.windowButton(P, "win-close", "x", "window.close"))));
  }
}
