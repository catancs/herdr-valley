# Herdr Valley

A cozy pixel-art farm layout for [Herdr](https://herdr.dev). Spaces are farms, agents are villagers, tabs are hanging signs, and an agent that needs you says so in a parchment dialogue box. Wood and parchment by day, indigo and lantern yellow by night.

![Herdr Valley, day on the left and night on the right](preview.png)

The same window in both looks. It follows your system appearance.

## A closer look

| | |
|---|---|
| ![The dialogue box](pictures/dialogue.png) | **The dialogue box.** When an agent needs you, or finishes while you look away, its villager says so and offers to take you there. |
| ![Hanging signs](pictures/signs.png) | **Hanging signs.** Tabs sit on the panes. A red mark means it needs you, dots mean it is working, a star means it is done. |

| Farms and farmhands | Friendship and journal |
|---|---|
| ![The sidebar](pictures/farm.png) | ![The friendship panel](pictures/friendship.png) |
| Every agent is one of twelve villagers, with a portrait, its hearts and what it is doing. | Finished work earns 2 points and an answer earns 1. Points become hearts, and the journal keeps the day. |

## Day

![Day](pictures/day.png)

## Night

![Night](pictures/night.png)

## More

| | |
|---|---|
| ![Files panel](pictures/files.png) | ![Changes panel](pictures/changes.png) |
| Herdr's Files panel, in the day colours. | Herdr's Changes panel, in the night colours. |
| ![After an answer](pictures/finished.png) | ![Panels hidden](pictures/focus.png) |
| After you answer: the journal fills in and the next villager speaks up. | Sidebar and side panel hidden, for when you only want the panes. |

The pictures are staged. `scripts/stage.sh` builds a made-up workspace with stand-in agents that print scripted transcripts and report real statuses, so everything the layout shows is drawn from live data. The project, the files and the conversations in them are invented.

## Add it to Herdr

Ask your agent:

> Read ~/.config/herdr-app/AGENTS.md, then add this layout: the GitHub folder of this repo.

Or by hand, from a clone of this repo:

```sh
./scripts/install.sh
herdr-app do layout.switch --name herdr-valley
```

The script copies `layouts/herdr-valley.json`, its preview, the two themes and `mods/herdr-valley/` into `~/.config/herdr-app`. It only touches files named `herdr-valley`. `ctrl-shift-l` switches back to your own layout, and deleting those files removes it.

## How friendship works

Every agent is one of twelve villagers, picked by its terminal address. A villager earns 2 points when its agent finishes a piece of work and 1 point when you answer it. Points turn into hearts, up to ten, and each heart costs more than the last: 2 points for the first, 110 for all ten. The Friends panel shows the hearts and a journal of the day.

## What is in here

- `layouts/herdr-valley.json`: the window.
- `themes/`: the day and night colours.
- `mods/herdr-valley/`: the mod that draws everything, its sprites and its font.
- `RECIPE.md`: the full brief, enough to rebuild the layout from an empty folder.
- `scripts/install.sh`: the installer.
- `scripts/stage.sh` and `scripts/unstage.sh`: build and remove the made-up workspace used for the pictures and for testing. They create `~/bakery-site` and `~/recipe-api` and refuse to run if either already exists.

To redraw the sprites after changing them: `node mods/herdr-valley/art/generate.mjs`.

## Licence

Code and art are MIT. The Pixelify Sans font is under the SIL Open Font License 1.1, see `mods/herdr-valley/fonts/OFL.txt`. All art is original and not taken from any game.
