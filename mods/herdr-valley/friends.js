// The side panel: how well you know each villager, and what happened today.
// Hearts come from the points the tabs role keeps (see kit.js for the rules).

import { div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { palette, root, frame, portrait, hearts, world, friends, journal, heartsFor, villagerOf, clock, isNight, VILLAGERS, MAX_HEARTS, POINTS } from "./kit.js";

const SAID = { finished: "finished", asked: "asked for you in", answered: "got your answer in" };

export default class Friends {
  heading(P, text) {
    return div().pb(3).border_b(2).border_color(P.parchLo).text_size(12).font_weight(700).child(text);
  }

  friend(P, v, points, here) {
    const n = heartsFor(points);
    const next = n < MAX_HEARTS ? (n + 1) * (n + 2) - points : 0;
    return h_flex().gap(8).items_center()
      .child(portrait(v, 26, { P }))
      .child(v_flex().flex_1().min_w(0).gap(3)
        .child(h_flex().gap(6).items_center()
          .child(div().font_weight(700).child(VILLAGERS[v]))
          .when(here, (el) => el.child(div().text_size(11).text_color(P.ok).child("here")))
          .child(div().flex_1())
          .child(div().text_size(11).text_color(P.dim).child(next ? `${next} to go` : "best friends")))
        .child(hearts(n, 12, isNight())));
  }

  line(P, e) {
    return h_flex().gap(6).items_start().text_size(12)
      .child(div().flex_none().w(52).text_color(P.dim).child(clock(e.at)))
      .child(div().flex_1().min_w(0).child(`${VILLAGERS[e.v] ?? "Someone"} ${SAID[e.kind] ?? e.kind} ${e.where}`));
  }

  render() {
    const P = palette();
    const w = world();
    const points = friends();
    const here = new Set(w.agents.map((a) => villagerOf(a.address)));
    const known = new Set([...Object.keys(points).map(Number), ...here]);
    const list = [...known].filter((v) => VILLAGERS[v]).sort((a, b) => (Number(points[b]) || 0) - (Number(points[a]) || 0) || a - b);
    const today = new Date().toDateString();
    const lines = journal().filter((e) => new Date(e.at).toDateString() === today).slice(0, 12);
    const small = (text) => div().text_size(12).text_color(P.dim).child(text);
    const body = v_flex().id("friends-scroll").size_full().p(10).gap(8).overflow_y_scrollbar()
      .child(this.heading(P, "FRIENDSHIP"))
      .children(list.map((v) => this.friend(P, v, Number(points[v]) || 0, here.has(v))))
      .when(!list.length, (el) => el.child(small("No one has stopped by yet.")).child(small("Start an agent and a villager moves in.")))
      .child(small(`Finished work earns ${POINTS.finished}. An answer earns ${POINTS.answered}.`))
      .child(div().h(2))
      .child(this.heading(P, "JOURNAL"))
      .children(lines.map((e) => this.line(P, e)))
      .when(!lines.length, (el) => el.child(small("Nothing has happened today yet.")));
    return root(v_flex().size_full().bg(P.wood), P).child(frame(body, { P }).flex_1());
  }
}
