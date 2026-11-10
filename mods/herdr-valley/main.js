// Herdr Valley: a cozy farm-sim window. The whole layout is this one mod, in
// roles. The layout gives each copy props { role }:
//   brand     the title over the sidebar (drag it to move the window)
//   farm      the sidebar: spaces as farms, agents as farmhands
//   tabs      tabs as hanging signs, the side panel buttons and the clock
//   pane      a pane's header, a wooden plaque
//   friends   the side panel: friendship hearts and the journal
//   dialogue  the parchment box an agent speaks in when it needs you
//   sill      the strip of wood under the panes

import { View, div } from "gpui-kit";
import { props } from "herdr";
import { palette } from "./kit.js";
import Brand from "./brand.js";
import Farm from "./farm.js";
import Tabs from "./tabs.js";
import Pane from "./pane.js";
import Friends from "./friends.js";
import Dialogue from "./dialogue.js";

class Sill {
  render() {
    return div().size_full().bg(palette().wood);
  }
}

const ROLES = { brand: Brand, farm: Farm, tabs: Tabs, pane: Pane, friends: Friends, dialogue: Dialogue, sill: Sill };

export default class HerdrValley extends View {
  init(p, cx) {
    const pr = props() ?? p ?? {};
    const R = ROLES[pr.role];
    this.role = R ? new R() : null;
    this.role?.init?.(pr, cx);
  }

  render(cx) {
    if (!this.role) return div().child(`herdr-valley: no role "${props()?.role}"`);
    return this.role.render(cx);
  }
}
