# Herdr Valley

A cozy pixel-art farm for your agents. The window is a wooden frame with parchment panels by day and an indigo night sky with lantern yellow after dark. Spaces are farms, agents are villagers with portraits, tabs are hanging signs, and when an agent needs you its villager says so in a parchment dialogue box. A side panel keeps friendship hearts for each villager and a journal of the day. All art is original.

![Herdr Valley](preview.png)

## What you see

Left to right, at zoom 1. Everything is drawn in the Pixelify Sans pixel font (shipped in `mods/herdr-valley/fonts/`), 13px unless noted, with square corners and 3px ink outlines.

- **Sidebar, 250px.** A 44px title strip ("Herdr Valley" with a sprout, room for the macOS window buttons) that drags the window. Under it one parchment panel with two lists:
  - **FARMS**: one row per space with a seed (no agents) or a sprout (has agents), the name, and "N farmhands" or "resting". The shown space has a darker parchment row. A `+` adds a space.
  - **FARMHANDS**: one row per agent, sorted blocked, done, working, idle. Each has a 30px villager portrait in an ink frame, the villager's name, a heart and its heart count, then where it works and its status word.
- **Sign bar, 44px**, over the panes. Tabs are signs that sit on the panes: the shown one is parchment, the others dark wood with light text. A `+` sign opens the new-terminal menu. On the right: three small parchment buttons (Friends, Files, Changes) and a clock plaque with a sun or moon, the weekday and date, and the time.
- **Panes.** Each pane has a 3px ink border (accent colour when focused) and a 30px dark wood header: the villager's portrait and name if it runs an agent, the program name, the folder, and the status.
- **Side panel, 250px**, a stack of three: Friends (this mod), Files and Changes (Herdr's shipped mods).
  - **FRIENDSHIP**: every villager you have met, most hearts first. Portrait, name, "here" in green if its agent is running, how many points to the next heart, and a row of ten hearts.
  - **JOURNAL**: today's events, newest first, with the time: "Hazel finished docs-pass", "Hazel asked for you in fix-flaky-tests", "Rowan got your answer in auth-refactor".
- **Dialogue box**, floating at the bottom centre of the panes, about 470 by 140px. Parchment in both appearances. Two lines of speech, two options, and on the right a 64px portrait, a name plate and the villager's hearts.
- An 8px strip of wood under the panes. There is no status bar.

Colours. Day: wood `#c7773a`, dark wood `#9a5424`, parchment `#fbdc9c`, parchment edge `#e3b56b`, ink `#4a1f0c`, text `#5a1e0e`, terminal `#fdf0cf` with `#4a2a14` text, accent `#c8402c`. Night: frame `#3a3166`, dark frame `#251e48`, panels `#2c2553`, ink `#0d0a1f`, text `#eadfff`, terminal `#14112b` with `#e4dbfa` text, accent `#ffcf5a`.

## How it behaves

- **Day and night** follow the system appearance (or the person's `appearance` setting). Nothing moves between them, only the colours change.
- **Villagers.** There are twelve: Maple, Juniper, Basil, Clover, Hazel, Rowan, Sorrel, Fern, Briar, Alder, Poppy, Linden. An agent's villager is its terminal number modulo 12, so `t16` is Hazel. The same villagers come back as terminal numbers cycle, which is why friendship carries over.
- **Agent status.**
  - working: three dots that count up (`.`, `..`, `...`) on the row, the sign and the pane header.
  - blocked: a red exclamation mark that bobs on the farmhand row, red status text, a glowing portrait frame (red by day, yellow by night), "needs you" on the pane header, and the dialogue box.
  - done: a yellow star on the row, the sign and the header, and the dialogue box.
  - idle: "zz" and "resting".
- **Dialogue box.** It shows for a blocked agent first, then for a done one, and only for agents whose pane is not focused. "Go to Hazel" or "Take a look" runs `agent.focus` for that terminal. "Not now" or "Later" hides it until that agent's status changes. With nothing to say the block draws nothing and disappears.
- **Friendship.** A villager earns 2 points when its agent goes from working to done or idle, and 1 point when it stops being blocked (you answered it). Heart n needs n * (n + 1) points in total: 2, 6, 12, 20, 30, 42, 56, 72, 90, 110. Points and the last 30 journal lines are kept in shared state, so they survive restarts.
- **Clock.** Updates every 20 seconds. Sun from 6:00 to 18:59, moon otherwise. From 23:00 to 4:59 the plaque also says "getting late".
- **Clicks.** A farm row selects that space; right-click opens Herdr's space menu. A farmhand row focuses that agent. A sign selects its tab, double-click renames it, right-click opens Herdr's tab menu, and the shown sign has an `x` that closes it. Friends, Files and Changes show that panel, and clicking the shown one hides the panel. A pane header focuses its pane; hovering it brings out split right, split down, zoom and close.
- **Demo data.** `herdr-app do herdr-valley.demo`, or a right-click on the title, swaps spaces, agents, hearts and journal for made-up ones (a small "demo" label shows next to the title) and back. It never writes over the real friendship data. The preview pictures were taken this way.

## Built from

- `layouts/herdr-valley.json`: root `row` with `titlebar: none`, `traffic_lights: [12, 16]`, `ui_font: "Pixelify Sans"`, `theme: { light: "herdr-valley", dark: "herdr-valley-night" }`, `background: canvas`, `terminal_padding: [12, 10]`.
  - `sidebar` (column, 250px): `brand` (44px, `window_drag`) and `farm`.
  - `work` (column): `tabs` (44px, `window_drag`), `work-body` (row, padding `[0, 8]`, gap 8) and `sill` (8px).
  - `work-body` holds `main` (`tab: active`, pane frame: gap 8, radius 0, 3px `border` colour, 3px `accent` focus, `lone: true`, a 30px header) and `panel` (column, 250px) with the stack `panel-body` of `friends`, `files`, `changes`. Its `floating` list has `dialogue`, edge `bottom`, align `center`.
- `themes/herdr-valley.json` and `themes/herdr-valley-night.json`: terminal colours and the panel colour overrides, so Herdr's own Files, Changes, menus and toasts match.
- `mods/herdr-valley/`: one mod, one copy per role, chosen by `props.role`:
  - `brand` (`brand.js`), `farm` (`farm.js`), `tabs` (`tabs.js`), `pane` (`pane.js`), `friends` (`friends.js`), `dialogue` (`dialogue.js`), `sill` (in `main.js`).
  - `kit.js`: both palettes (picked by `settings().dark`), the bevelled `frame`, sprites, the villager list, heart maths, and demo data.
  - `img/`: 12 faces and 10 small sprites, each an SVG of 1x1 rects, drawn with `image()`. `art/generate.mjs` writes them and `layouts/herdr-valley.svg` (run with Node; not needed at run time).
  - `fonts/`: Pixelify Sans Regular, Medium, SemiBold, Bold (SIL Open Font License).
- Shipped mods used: `files`, `changes`, `menu` (space and tab right-click), `new-menu` (the `+` sign), and the icons `mods/pane/{split-right,split-down,zoom,unzoom,close}.svg`.
- `herdr` functions: `spaces`, `agents`, `panes`, `layout`, `window`, `settings`, `home`, `props`, `shared`, `setShared`, `setAgentOrder`, `openOverlay`, `nextCommand`, `run`.
- Commands run: `space.select`, `space.new`, `agent.focus`, `tab.select`, `tab.rename`, `tab.close`, `pane.focus`, `pane.split`, `pane.zoom`, `pane.close`, `layout.show`, `layout.hide`, `layout.select`, `window.minimize`, `window.maximize`, `window.close`.
- Shared keys: `herdr-valley.friends`, `herdr-valley.journal`, `herdr-valley.demo`.
- It runs no programs, makes no network requests and reads no files outside its own folder.

## Watch out

- **A stretching box collapses inside a floating block.** A floating block is sized by its content, so the usual frame built from `flex_1` children comes out 0 by 0 and the dialogue never shows. The frame has a `fit: true` form made of plain nested divs for this.
- **The score is kept by the `tabs` role**, because it is always on screen. It compares each agent's status every 1.5 seconds on a timer. A status that flips and flips back inside that window is missed, and a mod reload forgets the previous statuses, so the first change after a reload is not counted.
- **`herdr-app check` proves little here.** It loads the mod with no props, so no role is drawn. Check in the app with `layout.switch`, `herdr-app status` (errors must be empty) and `herdr-app shot`.
- **Two agents can share a villager** if their terminal numbers are 12 apart (`t3` and `t15`). They then share a portrait and hearts.
- **The mod's own colours come from its two palettes, not the theme picker.** Picking another theme recolours the terminals and Herdr's shipped panels but not the wood and parchment.
- **The dialogue box only takes you to the agent.** It does not show the agent's question or answer it for you, and it has no keyboard control.
- Tabs cannot be reordered by dragging the signs, and there is no narrow rail form of the sidebar (minimum 200px).
- A pale sprite disappears on parchment: the moon and the empty heart each have a day and a night file.
- The window buttons for Linux and Windows are drawn as `-`, `o`, `x` when `window().buttons` is true. That path has not been run; it was built and checked on macOS only.

## Done when

- `herdr-app do layout.switch --name herdr-valley` shows the window and `herdr-app status` lists no errors.
- The window follows the system appearance: wood and parchment in light, indigo in dark.
- Each running agent has a farmhand row with a portrait and a name from the list of twelve, and the same villager on its pane header.
- `herdr-app do herdr-valley.demo` shows two farms, three farmhands (Hazel needs you, Alder done, Rowan working), hearts 3, 2 and 1, four journal lines, and a dialogue box where Hazel asks for you. Running it again brings the real data back.
- Clicking "Not now" hides the dialogue box and the next one (Alder, "All finished") takes its place.
- After a real agent stops for a permission prompt, the journal gains a line "<villager> asked for you in <place>".
- Friends, Files and Changes each show their panel, and clicking the shown one hides it.
