// The title over the sidebar. The block is a window_drag one, so dragging it
// moves the window. It says "staged" while stage mode hides the other spaces.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { window, settings } from "herdr";
import { palette, root, sprite, staged } from "./kit.js";

export default class Brand {
  render() {
    const P = palette();
    const w = window();
    const zoom = Number(settings()?.zoom) || 1;
    const lights = w?.platform === "macos" && w.titlebar === "none" && !w.fullscreen;
    return root(h_flex().id("valley-brand").size_full().bg(P.wood).pl(lights ? 80 / zoom : 12).pr(10).gap(7).items_center(), P)
      .child(sprite("sprout", 16))
      .child(div().text_size(15).font_weight(700).text_color(P.onWood).truncate().child("Herdr Valley"))
      .when(Boolean(staged()), (el) => el.child(div().text_size(11).text_color(P.onWood).child("staged")));
  }
}
