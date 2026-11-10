// The title over the sidebar. The block is a window_drag one, so dragging it
// moves the window. Right-click switches the made-up demo data on and off.

import { div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { window, settings, setShared } from "herdr";
import { palette, root, sprite, demo, KEYS } from "./kit.js";

export default class Brand {
  render() {
    const P = palette();
    const w = window();
    const zoom = Number(settings()?.zoom) || 1;
    const lights = w?.platform === "macos" && w.titlebar === "none" && !w.fullscreen;
    return root(h_flex().id("valley-brand").size_full().bg(P.wood).pl(lights ? 80 / zoom : 12).pr(10).gap(7).items_center(), P)
      .on_mouse_down("right", (_e, cx) => { cx.stop_propagation(); setShared(KEYS.DEMO, !demo()); })
      .child(sprite("sprout", 16))
      .child(div().text_size(15).font_weight(700).text_color(P.onWood).truncate().child("Herdr Valley"))
      .when(demo(), (el) => el.child(div().text_size(11).text_color(P.onWood).child("demo")));
  }
}
