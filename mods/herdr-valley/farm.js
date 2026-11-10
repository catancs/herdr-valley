// The sidebar: spaces are farms, agents are farmhands. A farmhand's row shows
// its villager portrait, its hearts so far, where it works and what it is doing.

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { run, openOverlay, setAgentOrder } from "herdr";
import { palette, root, frame, sprite, portrait, world, friends, heartsFor, villagerOf, VILLAGERS, STATUS_WORD } from "./kit.js";

const ORDER = { blocked: 0, done: 1, working: 2, idle: 3 };

export default class Farm {
  heading(P, text, action) {
    return h_flex().items_center().justify_between().pb(3).border_b(2).border_color(P.parchLo)
      .child(div().text_size(12).font_weight(700).child(text))
      .when(Boolean(action), (el) => el.child(action));
  }

  space(P, w, s) {
    const hands = w.agents.filter((a) => (w.demo ? a.space_name === s.name : a.space === s.id)).length;
    return h_flex().id(`farm-${s.id}`).px(4).py(3).gap(8).items_center().bg(s.active ? P.parchLo : P.parch)
      .hover((st) => st.bg(P.parchLo))
      .on_click(() => { if (!w.demo) run("space.select", { id: s.id }); })
      .on_mouse_down("right", (_e, cx) => {
        cx.stop_propagation();
        if (!w.demo) openOverlay({ mod: "menu", kind: "popup", width: 200, height: 260, props: { tab: "space", target: { id: s.id } } });
      })
      .child(sprite(hands ? "sprout" : "seed", 16))
      .child(v_flex().flex_1().min_w(0)
        .child(div().truncate().font_weight(s.active ? 700 : 400).child(s.name))
        .child(div().text_size(11).text_color(P.dim).child(hands ? `${hands} farmhand${hands === 1 ? "" : "s"}` : "resting")));
  }

  mark(P, status) {
    if (status === "blocked") return div().relative().w(8).h(12).flex_none().loop("top", { from: 0, to: -3, period: 700 }).child(sprite("bang", 8, 12));
    if (status === "done") return sprite("star", 12);
    if (status === "working") return div().w(16).flex_none().font_weight(700).text_color(P.warn).frames([".", "..", "..."], 320);
    return div().flex_none().text_size(11).text_color(P.dim).child("zz");
  }

  hand(P, w, a, points) {
    const v = villagerOf(a.address);
    const blocked = a.status === "blocked";
    // An unnamed tab is only a number, so the farm it is on says more.
    const here = w.spaces.find((s) => s.active)?.name === a.space_name;
    const where = /^\d+$/.test(a.tab_name) ? a.space_name : here ? a.tab_name : `${a.space_name} / ${a.tab_name}`;
    return h_flex().id(`hand-${a.address}`).px(4).py(4).gap(8).items_center().bg(a.focused ? P.parchLo : P.parch)
      .hover((st) => st.bg(P.parchLo))
      .on_click(() => { if (!w.demo) run("agent.focus", { terminal: a.address }); })
      .child(portrait(v, 30, { P, glow: blocked }))
      .child(v_flex().flex_1().min_w(0)
        .child(h_flex().gap(6).items_center()
          .child(div().truncate().font_weight(700).child(VILLAGERS[v]))
          .child(sprite("heart", 9, 8))
          .child(div().text_size(11).text_color(P.dim).child(String(heartsFor(points[v])))))
        .child(div().text_size(11).truncate().text_color(blocked ? P.bad : P.dim).child(`${where} · ${STATUS_WORD[a.status] ?? a.status}`)))
      .child(this.mark(P, a.status));
  }

  render() {
    const P = palette();
    const w = world();
    const points = friends();
    const hands = [...w.agents].sort((a, b) => (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9));
    if (!w.demo) setAgentOrder(hands.map((a) => a.address));
    const plus = div().id("farm-new").w(18).h(18).flex().items_center().justify_center().font_weight(700)
      .hover((st) => st.bg(P.parchLo)).on_click(() => run("space.new")).child("+");
    const body = v_flex().id("farm-scroll").size_full().p(8).gap(5).overflow_y_scrollbar()
      .child(this.heading(P, "FARMS", plus))
      .children(w.spaces.map((s) => this.space(P, w, s)))
      .child(div().h(4))
      .child(this.heading(P, "FARMHANDS"))
      .children(hands.map((a) => this.hand(P, w, a, points)))
      .when(!hands.length, (el) => el.child(div().text_size(12).text_color(P.dim).child("Nobody is working yet.")).child(div().text_size(12).text_color(P.dim).child("Start an agent from the + sign.")));
    return root(v_flex().size_full().bg(P.wood).pl(8).pb(8), P).child(frame(body, { P }).flex_1());
  }
}
