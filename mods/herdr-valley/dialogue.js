// The dialogue box, floating over the panes. When an agent needs you, or
// finished while you looked away, its villager says so and offers to take you
// there. It is parchment by day and by night, so at night it is the brightest
// thing in the window. With nothing to say it draws nothing and disappears.

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { run } from "herdr";
import { palette, root, frame, portrait, hearts, world, friends, heartsFor, villagerOf, VILLAGERS } from "./kit.js";

export default class Dialogue {
  init() { this.dismissed = new Set(); }

  news(w) {
    const list = w.agents
      .filter((a) => (a.status === "blocked" || a.status === "done") && (w.demo || !a.focused))
      .filter((a) => !this.dismissed.has(`${a.address}:${a.status}`))
      .sort((a, b) => (a.status === "blocked") - (b.status === "blocked") || a.seq - b.seq);
    return list.pop() ?? null;
  }

  option(P, id, text, first, action) {
    return h_flex().id(id).px(4).gap(6).items_center().hover((s) => s.bg(P.parchLo))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click((_e, cx) => { action(); cx.notify(); })
      .child(div().w(8).font_weight(700).child(first ? ">" : ""))
      .child(div().font_weight(first ? 700 : 400).child(text));
  }

  render() {
    const w = world();
    const a = this.news(w);
    // Forget dismissals once their agents have moved on.
    for (const k of [...this.dismissed]) {
      const [addr, st] = k.split(":");
      if (!w.agents.some((x) => x.address === addr && x.status === st)) this.dismissed.delete(k);
    }
    if (!a) return div();
    const P = palette(false);
    const v = villagerOf(a.address);
    const name = VILLAGERS[v];
    const key = `${a.address}:${a.status}`;
    const where = /^\d+$/.test(a.tab_name) ? a.space_name : `${a.space_name} / ${a.tab_name}`;
    const blocked = a.status === "blocked";
    const says = blocked
      ? [`I need you over in ${where}.`, "Can you come and take a look?"]
      : [`All finished in ${where}.`, "Want to see what I did?"];
    const go = () => { this.dismissed.add(key); if (!w.demo) run("agent.focus", { terminal: a.address }); };
    const text = v_flex().w(380).gap(10)
      .child(v_flex().gap(2).text_size(15).children(says.map((l) => div().child(l))))
      .child(v_flex().gap(2).text_size(14)
        .child(this.option(P, "say-go", blocked ? `Go to ${name}` : "Take a look", true, go))
        .child(this.option(P, "say-later", blocked ? "Not now" : "Later", false, () => this.dismissed.add(key))));
    const who = v_flex().flex_none().gap(5).items_center()
      .child(portrait(v, 64, { P, border: 3 }))
      .child(div().px(8).border(2).border_color(P.ink).bg(P.wood).text_color(P.onWood).text_size(12).font_weight(700).child(name))
      .child(hearts(heartsFor(friends()[v]), 7, false));
    return root(frame(h_flex().p(12).gap(16).items_start().child(text).child(who), { P, fit: true }), P);
  }
}
