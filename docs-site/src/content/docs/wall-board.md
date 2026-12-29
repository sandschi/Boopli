---
title: Wall board
description: A view for a tablet or screen on the wall, and how to make your own tile.
---

A view for a tablet or screen on the wall. Open it with the 🖥 **Wall board** button, or put its link (`/boopli?wall`, or `/boopli?wall=desk` for a board named "desk") on the tablet's start page. A board is a grid of **tiles**. Select the pencil ✎ on the wall (or **Edit on the wall** in Settings) to change it right there, like a Home Assistant dashboard: select a tile to change its size, place and settings, add tiles, and see it as a wall, a tablet or a phone before you save. The tiles: clock, your pet in its room, what is due now (with **Done**, **On it** and **Snooze**, or **Resume nudges** after selecting **On it**), what is coming up, any Home Assistant entity (select a tile to toggle a switch, run a script, activate a scene or press a button, depending on the entity), the weather, the next calendar events, a camera image, a note and a **Home Assistant card**. The board is a grid of square cells (16 by 9 by default, the shape of a screen) that is scaled to fit the display, so it looks the same on every screen and never scrolls. Drag a tile to move it (tiles in the way move aside), drag its corner to resize it, and use **Finer grid (cells half as big)** in the board settings for smaller steps. You can have several boards (a "wall" one and a "desk" one). While away mode is on, an **Away mode is on** banner appears at the top of the wall (and takes no space otherwise). The board keeps the screen awake where the browser allows it. During quiet hours, it dims, goes black with a small clock, or stays as it is, as you choose. “Quiet hours until 07:30” appears at the top of the wall board, or under the clock on the black screen. The board stays on while a step is due or for 30 seconds after a tap, with a gray hint next to the line that tells you why (“A step is due” or “On briefly after a tap”). Every tile is its own small file, so adding your own is easy (see below).

You can choose a **Look** for every tile except the **Home Assistant card** tile. The options are **New (card)**, a rounded card with a soft color gradient like on the Today page, or **Old (flat)**, with only a thin line on top. New is the default. The color setting only applies to the new look. Each tile with a **Look** setting has its own default color. Choose **Own color** to pick a different color with your browser's color picker. Boopli uses that one color to set the colors of the card background, edge, label and main button.

## Home Assistant cards

In the wall board editor, add a **Home Assistant card** tile. Select a dashboard, a view and then a card. You can also use custom cards you’ve installed, like Mushroom. To paste or edit YAML, open **Advanced** and select **Use this code** when you’re done.

Boopli copies the card. Later edits on the dashboard won’t change the copy. A stack counts as one card. Boopli leaves out the card’s **Visibility** conditions, so it always shows on the wall board. It keeps its own design. If it’s taller than the tile, scroll inside the tile.

Only administrators can add or change a card. If you can edit the wall board, you can still move, resize or remove the tile.

**Anyone who can reach the screen can use the card** with the permissions of the account signed in there. Boopli warns you when you select a card with a lock or an alarm system.

![A wall board with the current step, the pet, the clock and what is coming up](/Boopli/img/wall.jpg)

## Make your own wall tile

A tile is one small element in `frontend/src`. Copy `wall-tile-note.ts` (the smallest one), draw what you want from `this.hass`, `this.snapshot` and `this.options`, and give it the name `wall-tile-<type>` (underscores in the type become dashes). Then import it and add one entry to the list in `wall-tiles.ts` (its name, size and the options the board settings should show), and list the same options in `TILE_OPTIONS` in `engine.py` so the integration can check them. Give your tile a standard color in `wall-hues.ts`. Boopli adds the look and color options automatically to all tiles except the **Home Assistant card** tile. Run `npm run build` in `frontend`.
