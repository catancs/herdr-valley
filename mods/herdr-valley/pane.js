// A pane's header: a dark wooden plaque. An agent's pane shows its villager;
// a plain terminal shows the program. Hover brings out split, zoom and close.
// Props from the app: { pane, terminal }.

import { div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, home } from "herdr";
import { palette, root, sprite, portrait, agentOfPane, villagerOf, VILLAGERS, STATUS_WORD, demo } from "./kit.js";

function folder(cwd) {
  if (demo()) return "~/bakery-site";
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
}

export default class Pane {
  init() { this.hovered = false; }

  button(P, id, icon, command, args) {
    return div().id(id).p(3).text_color(P.onWood).hover((s) => s.bg(P.wood))
      .on_click((_e, cx) => { cx.stop_propagation(); run(command, args); })
      .child(svg(`mods/pane/${icon}.svg`).size(14));
  }

  render() {
    const P = palette();
    const p = panes().find((x) => x.pane === props()?.pane);
    if (!p) return div();
    const pane = p.pane;
    const a = agentOfPane(p);
    const v = a ? villagerOf(a.address) : null;
    const program = ((p.program?.agent || p.program?.shell) && p.program.name) || p.title || p.program?.name || "shell";
    const st = a?.status;
    return root(h_flex().id(`valley-pane-${pane}`).size_full().px(8).gap(8).items_center().bg(P.woodLo).border_b(3).border_color(P.ink).text_size(12), P)
      .text_color(P.onWood)
      .on_hover((hovered, cx) => { this.hovered = hovered; cx.notify(); })
      .on_click(() => run("pane.focus", { pane }))
      .when(a !== null, (el) => el
        .child(portrait(v, 16, { P, border: 1, glow: st === "blocked" }))
        .child(div().flex_none().font_weight(700).child(VILLAGERS[v])))
      .child(div().flex_none().truncate().max_w(220).child(a ? (a.program?.name ?? program) : program))
      .child(div().flex_1().min_w(0).truncate().text_color(P.woodHi).child(folder(p.cwd)))
      .when(st === "working", (el) => el.child(div().w(14).flex_none().font_weight(700).text_color(P.warn).frames([".", "..", "..."], 320)))
      .when(st === "blocked", (el) => el.child(sprite("bang", 6, 9)).child(div().flex_none().font_weight(700).text_color(P.onWood).child(STATUS_WORD.blocked)))
      .when(st === "done", (el) => el.child(sprite("star", 10)))
      .when(this.hovered, (el) => el
        .child(this.button(P, `vp-r-${pane}`, "split-right", "pane.split", { direction: "right", pane }))
        .child(this.button(P, `vp-d-${pane}`, "split-down", "pane.split", { direction: "down", pane }))
        .child(this.button(P, `vp-z-${pane}`, p.zoomed ? "unzoom" : "zoom", "pane.zoom", { pane }))
        .child(this.button(P, `vp-x-${pane}`, "close", "pane.close", { pane })));
  }
}
