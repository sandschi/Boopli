import { LitElement, css, unsafeCSS, type PropertyValues } from "lit";
import { BOOPLI_FONT } from "./fonts";
import { needsDarkInk, labelTakesHue, tileHue, toHex } from "./wall-hues";
import type { Hass, Snapshot, TileOptions } from "./types";

/**
 * What every tile of the wall board has in common. A tile is one small element that draws one thing
 * (the clock, the pet, ...). It is given the live `hass`, the Boopli `snapshot`, the time `nowMs`
 * and its own `options`, and it draws nothing else. `preview` means it is shown in the editor: it
 * must not do anything when touched.
 *
 * To make a tile of your own: copy a small one (wall-tile-note.ts), register it in wall-tiles.ts.
 */
export class WallTile extends LitElement {
  static properties = {
    hass: { attribute: false },
    snapshot: { attribute: false },
    nowMs: { type: Number },
    options: { attribute: false },
    preview: { type: Boolean },
  };

  declare hass?: Hass;
  declare snapshot?: Snapshot;
  declare nowMs: number;
  declare options: TileOptions;
  declare preview: boolean;

  constructor() {
    super();
    this.nowMs = Date.now();
    this.options = {};
    this.preview = false;
  }

  /** The tile's type, from its element name: wall-tile-due-now is due_now. */
  protected get tileType(): string {
    return this.localName.replace(/^wall-tile-/, "").replace(/-/g, "_");
  }

  /** Every tile has a style (the new card look, or the old flat one) and, in the new look, a colour. */
  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    // the theme can change (light / dark) while the options stay: then the label is checked again
    const themes = this.hass?.themes;
    if (!changed.has("options") && themes === this._themes) return;
    this._themes = themes;
    this.toggleAttribute("old", this.text("style", "new") === "old");
    const hue = tileHue(this.tileType, this.options.color);
    this.style.setProperty("--hue", hue);
    // any colour can be picked, so the text on it is chosen to stay readable, in the theme's own colours
    this.toggleAttribute("dark-ink", needsDarkInk(hue));
    const theme = getComputedStyle(this);
    // a see-through text colour is checked as it looks on the card; a theme colour that cannot be read
    // (a name, hsl(...), ...) is not guessed: the label stays grey then
    const card = toHex(theme.getPropertyValue("--card-background-color"));
    const text = card && toHex(theme.getPropertyValue("--primary-text-color"), card);
    this.toggleAttribute("plain-label", !card || !text || !labelTakesHue(hue, text, card));
  }
  private _themes?: unknown;

  /** An option as text, a number or a yes/no (the saved value, else the fallback). */
  protected text(key: string, fallback = ""): string {
    const v = this.options[key];
    return typeof v === "string" ? v : fallback;
  }
  protected num(key: string, fallback: number): number {
    const v = this.options[key];
    return typeof v === "number" ? v : fallback;
  }
  protected flag(key: string, fallback = false): boolean {
    const v = this.options[key];
    return typeof v === "boolean" ? v : fallback;
  }
}

/**
 * The look every tile shares, with text that grows with the tile. The new look is a card like the ones
 * on Today: round corners, an edge and a soft gradient, all made from one colour (--hue, set from the
 * tile's options). The old look ([old]) has no box, only a thin line on top. A tile that needs other
 * room inside sets `padding` on its :host; that wins in both looks.
 */
export const wallTileStyles = css`
  :host {
    --pane: var(--card-background-color, #1c1c1c);
    /* the room inside and the corners shrink on a small screen, so a small tile keeps its content */
    --pad: clamp(6px, 1.4vmin, 12px) clamp(8px, 1.6vmin, 14px);
    /* the buttons take the tile's colour: the main one fully, the others a hint of it (variables, so a
       tile's own button rules still win) */
    --btn-bg: color-mix(in srgb, var(--hue) 8%, transparent);
    --btn-edge: color-mix(in srgb, var(--hue) 35%, var(--divider-color));
    --main-bg: linear-gradient(180deg, var(--hue), color-mix(in srgb, var(--hue) 74%, #000));
    --main-edge: color-mix(in srgb, var(--hue) 55%, #000);
    --main-ink: #fff;
    --line: color-mix(in srgb, var(--hue) 22%, var(--divider-color)); /* thin lines between rows */
    --glow: var(--hue); /* the glow of something that is on */
    display: block;
    container-type: size; /* the text grows with the width and shrinks with the height of the tile */
    height: 100%;
    min-height: 0;
    overflow: hidden;
    color: var(--primary-text-color);
    padding: var(--pad);
    border-radius: clamp(10px, 2.2vmin, 18px);
    border: 1px solid color-mix(in srgb, var(--hue) 45%, transparent);
    background: linear-gradient(155deg, color-mix(in srgb, var(--hue) 20%, var(--pane)), var(--pane) 62%);
    box-shadow: 0 3px 12px rgba(0, 0, 0, 0.25);
    font-family: ${unsafeCSS(BOOPLI_FONT)};
  }
  /* a light colour: black text, and the button gets lighter towards the top instead of darker below */
  :host([dark-ink]) {
    --main-bg: linear-gradient(180deg, color-mix(in srgb, var(--hue) 74%, #fff), var(--hue));
    --main-ink: #000;
  }
  :host([old]) {
    --pad: 12px 8px 0;
    --btn-bg: transparent;
    --btn-edge: var(--divider-color);
    --main-bg: var(--boopli-accent, var(--primary-color));
    --main-edge: var(--boopli-accent-deep, #2a6e8a);
    --main-ink: var(--boopli-accent-ink, var(--text-primary-color, #fff));
    --line: var(--divider-color);
    --glow: var(--boopli-accent, var(--primary-color));
    background: none;
    border: 0;
    border-top: 3px solid var(--divider-color);
    border-radius: 0;
    box-shadow: none;
  }
  :host([hidden]) {
    display: none;
  }
  * {
    box-sizing: border-box;
  }
  .label {
    color: color-mix(in srgb, var(--hue) 55%, var(--primary-text-color));
    font-weight: 600;
    font-size: clamp(12px, 3.2cqw, 18px);
    margin-bottom: 4px;
  }
  /* a colour that is too weak to read here: then the label is grey, a bit stronger than the theme's
     grey, because the card behind it is tinted */
  :host([plain-label]) .label {
    color: color-mix(in srgb, var(--primary-text-color) 50%, var(--secondary-text-color));
  }
  :host([old]) .label {
    color: var(--secondary-text-color);
    font-weight: normal;
  }
  .huge {
    font-size: clamp(24px, min(18cqw, 38cqh), 120px);
    font-weight: 300;
    line-height: 1.05;
  }
  .big {
    font-size: clamp(18px, min(8cqw, 16cqh), 56px);
    line-height: 1.15;
  }
  .normal {
    font-size: clamp(14px, min(4.4cqw, 9cqh), 26px);
    line-height: 1.3;
  }
  .small {
    font-size: clamp(12px, 3.2cqw, 18px);
  }
  .muted {
    color: var(--secondary-text-color);
  }
  .center {
    display: grid;
    place-items: center;
    height: 100%;
    text-align: center;
  }
  button {
    font: inherit;
    cursor: pointer;
    color: var(--primary-text-color);
    background: var(--btn-bg);
    border: 1px solid var(--btn-edge);
    border-radius: 14px;
    padding: 10px 16px;
    min-height: 52px;
    font-size: clamp(15px, 4.2cqw, 24px);
  }
  /* The chunky button, like Done on Today: a thick darker edge that sinks when pressed. */
  button.primary {
    background: var(--main-bg);
    border: 0;
    border-bottom: 6px solid var(--main-edge);
    border-radius: 16px;
    color: var(--main-ink);
    font-weight: 600;
    transition: transform 0.08s, border-bottom-width 0.08s;
  }
  button.primary:active:not(:disabled) {
    transform: translateY(4px);
    border-bottom-width: 2px;
  }
  button:disabled {
    opacity: 0.5;
  }
  .error {
    color: var(--error-color, #db4437);
    font-size: clamp(12px, 3.2cqw, 18px);
  }
`;
