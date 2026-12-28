import { css, html, type PropertyValues } from "lit";
import { WallTile, wallTileStyles } from "./wall-tile";
import { cardHelpers, retryResources, type HaCard, type HaCardConfig } from "./ha-cards";
import { t } from "./i18n";

/** Any card of a Home Assistant dashboard, custom cards too. Options: config (the card's config as JSON text, see boopli-card-picker.ts). */
export class WallTileHaCard extends WallTile {
  static properties = { ...WallTile.properties, _state: { state: true } };
  declare _state: "empty" | "loading" | "ready" | "failed";
  private _card?: HaCard;
  private _built?: string; // the config text the card was built from
  private _down = false; // the connection to Home Assistant was lost

  constructor() {
    super();
    this._state = "empty";
  }

  protected willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const text = this.text("config").trim();
    const down = this.hass?.connected === false;
    const back = this._down && !down;
    this._down = down;
    if (back && this.hass && text) retryResources(this.hass);
    if (this.hass && (text !== this._built || (back && this._state === "failed"))) {
      this._built = text;
      void this._build(text);
    }
    if (this._card && changed.has("hass")) this._card.hass = this.hass;
  }

  private async _build(text: string): Promise<void> {
    this._card = undefined;
    if (!text) {
      this._state = "empty";
      return;
    }
    this._state = "loading";
    try {
      const config = JSON.parse(text) as HaCardConfig;
      if (typeof config?.type !== "string") throw new Error("no card type");
      const helpers = await cardHelpers(this.hass!);
      if (this._built !== text) return; // the config changed while loading
      const card = helpers.createCardElement(config);
      card.layout = "grid"; // fill the tile, as in a section of a dashboard
      card.hass = this.hass;
      // a custom card that arrives late (or changes) asks to be built again
      card.addEventListener("ll-rebuild", (e) => {
        e.stopPropagation();
        if (this._card === card) void this._build(text);
      });
      this._card = card;
      this._state = "ready";
    } catch (e) {
      if (this._built !== text) return;
      console.warn(e);
      this._state = "failed";
    }
  }

  render() {
    if (this._card && this._state === "ready") return html`<div class="card" ?inert=${this.preview}>${this._card}</div>`;
    const words = { empty: "wall_tile_ha_card.pick_a_card", loading: "common.loading", failed: "wall_tile_ha_card.cannot_show", ready: "common.loading" }[this._state];
    return html`<div class="center muted normal">${t(words)}</div>`;
  }

  static styles = [
    wallTileStyles,
    css`
      /* the card brings its own box */
      :host,
      :host([old]) {
        padding: 0;
        border: 0;
        background: none;
        box-shadow: none;
      }
      .card {
        height: 100%;
        overflow: auto; /* a card that is taller than the tile scrolls */
      }
      .card > * {
        display: block;
        height: 100%;
      }
    `,
  ];
}
customElements.define("wall-tile-ha-card", WallTileHaCard);
