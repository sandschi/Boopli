---
title: Development
description: Build the panel, run the tests, actions and events.
---

The panel is a [Lit](https://lit.dev/) web component in `frontend/`. The built bundle in `custom_components/boopli/frontend/` is committed, so installing needs no Node.

```sh
cd frontend
npm install
npm run build
```

The chore and run logic lives in `custom_components/boopli/engine.py` and has no Home Assistant imports. Its tests run with plain pytest:

```sh
pip install pytest
pytest tests
```

## Branches and releases

Open all feature pull requests against `dev`. The Python tests, Frontend, hassfest and HACS validation checks all need to pass.

Every merge into `dev` publishes a pre-release such as `v0.1.0-alpha.3`. The workflow picks the next alpha number.

For a stable release, first merge `dev` into `main` with a pull request. Then run **Stable release** in GitHub Actions on `main`.

On `dev`, the version in `custom_components/boopli/manifest.json` is the next stable version with `-dev` at the end, such as `0.1.0-dev`. After each stable release, bump that version (for example to `0.2.0-dev`) so the alpha workflow can run again.

## Adding shop items

A shop item is data: one row in `SHOP_ITEMS` in `engine.py` (price, kind, level or achievement it needs), its picture and where it goes in `frontend/src/shop-art.ts`, and its name in the language files (`shop.item_<id>`). Nothing else is touched.

| What | The picture and where it goes |
|---|---|
| A wall or floor colour or pattern | one entry in `ROOM_PAINT` |
| Something that stands in the room | one row in `ROOM_ITEMS`: its picture and a spot (`SPOTS`) |
| Something that sits on another item (a gem on a bowl) | a row in `ROOM_ITEMS` with `attach` and the item it sits on |
| Something for one kind of pet only | `species` on its row |
| A pet's fur colour | one entry in `PET_FUR` (`shop-art.ts`) |
| A scarf or a bow tie | one entry in `NECK_WEAR` (`pet-wear.ts`; a striped scarf is two colours, `"#scarf\|#stripes"`) |
| A hat or a crown | one drawing in `HATS` and its picture box in `PICTURE_BOX` (`pet-wear.ts`), drawn once for every pet; each pet says where its head is (`HAT` in `pet-<kind>.ts`) |
| What an achievement unlocks | a design: one entry in `DESIGN_PAINT` (`design-art.ts`, a motif for each series and a colour for each tier) and one row in `SHOP_ITEMS` with `achievement=`; a legendary tier also unlocks the crown of its series |

Unlocks follow one rule: an achievement unlocks exactly one design (a room pattern in a tier colour), the legendary tier of a series also unlocks its crown, and everything else unlocks by level, so that every level from 1 to 20 gives something. A gold item that hangs on no achievement sits at `GOLD_LEVEL` (20). A test checks all of this.

To look at every item at a glance, run the check page. It is for development only and is not part of the panel:

```sh
cd frontend
npm run check
```

It opens http://localhost:5173/dev/items.html with each room item, every colour and pattern, and every pet with each fur colour, scarf, bow tie, hat and crown.

## Texts and translations

The panel's texts are in `frontend/src/i18n/en.json` and are used with `t("key")`. Do not type a text directly into the code: `npm run i18n:check` (also part of `npm run build`) fails when it finds one. See [Translating Boopli](/Boopli/translating/).
