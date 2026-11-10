# Herdr Valley

A cozy pixel-art farm layout for [Herdr](https://herdr.dev). Spaces are farms, agents are villagers, tabs are hanging signs, and an agent that needs you says so in a parchment dialogue box. Wood and parchment by day, indigo and lantern yellow by night.

![Herdr Valley at night](preview.png)

![Herdr Valley by day](preview-day.png)

Both pictures use the built-in demo data. The project, file and villager names in them are made up.

## Add it to Herdr

Ask your agent:

> Read ~/.config/herdr-app/AGENTS.md, then add this layout from the GitHub folder of this repo.

Or by hand, from a clone of this repo:

```sh
./scripts/install.sh
herdr-app do layout.switch --name herdr-valley
```

The script copies `layouts/herdr-valley.json`, its preview, the two themes and `mods/herdr-valley/` into `~/.config/herdr-app`. It only touches files named `herdr-valley`. `ctrl-shift-l` switches back to your own layout, and deleting those files removes it.

## How friendship works

Every agent is one of twelve villagers, picked by its terminal number. A villager earns 2 points when its agent finishes a piece of work and 1 point when you answer it. Points turn into hearts, up to ten, and each heart costs more than the last. The Friends panel shows the hearts and a journal of the day.

## What is in here

- `layouts/herdr-valley.json`: the window.
- `themes/`: the day and night colours.
- `mods/herdr-valley/`: the mod that draws everything, its sprites and its font.
- `RECIPE.md`: the full brief, enough to rebuild the layout from an empty folder.
- `scripts/`: the installer and the two made-up terminal transcripts used for the pictures.

To redraw the sprites after changing them: `node mods/herdr-valley/art/generate.mjs`.

## Licence

Code and art are MIT. The Pixelify Sans font is under the SIL Open Font License 1.1, see `mods/herdr-valley/fonts/OFL.txt`. All art is original and not taken from any game.
