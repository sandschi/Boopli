import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { cardCode, errorMessage } from "./api";
import { cardHelpers, type HaCard, type HaCardConfig } from "./ha-cards";
import { friendlyName } from "./helpers";
import type { Hass } from "./types";
import { t } from "./i18n";

interface View {
  title: string;
  cards: HaCardConfig[];
}
interface Dashboard {
  title: string;
  views: View[];
}
interface RawView {
  title?: string;
  cards?: unknown[];
  sections?: { cards?: unknown[] }[];
}

/** What only means something on a dashboard: where a card sits there, and when it is shown. */
const PLACE_KEYS = ["grid_options", "layout_options", "view_layout", "visibility"];

/** Whether a card has to do with a lock or an alarm system. */
export function opensSomething(config: string): boolean {
  return /\b(lock|alarm_control_panel)\.[a-z0-9_]+/.test(config);
}

/** The cards of one page of a dashboard, wherever they sit on it. */
function cardsOf(view: RawView): HaCardConfig[] {
  const all = [...(view.cards ?? []), ...(view.sections ?? []).flatMap((s) => s?.cards ?? [])];
  return all
    .filter((c): c is HaCardConfig => !!c && typeof (c as HaCardConfig).type === "string")
    .map((c) => Object.fromEntries(Object.entries(c).filter(([key]) => !PLACE_KEYS.includes(key))) as HaCardConfig);
}

/**
 * Choose a card for the wall board: select one that is already on a dashboard (it is copied), or give its
 * code under Advanced. Sends `card-pick` with the config as JSON text.
 */
export class BoopliCardPicker extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { type: String },
    admin: { type: Boolean },
    _dashboards: { state: true },
    _dash: { state: true },
    _view: { state: true },
    _code: { state: true },
    _error: { state: true },
    _busy: { state: true },
  };

  declare hass?: Hass;
  declare config: string;
  declare admin: boolean;
  declare _dashboards: Dashboard[] | null; // null: still loading
  declare _dash: number;
  declare _view: number;
  declare _code: string; // the code as it is in the box
  declare _error: string;
  declare _busy: boolean;

  private _loading = false;
  private _cards = new Map<string, HaCard | null>(); // the cards shown, by config (null: it broke, only its name is shown)
  private _coded?: string; // the config the code in the box belongs to
  private _typed = 0; // counts what is typed in the box
  private _picks = 0; // counts the cards selected

  constructor() {
    super();
    this.config = "";
    this.admin = false;
    this._dashboards = null;
    this._dash = 0;
    this._view = 0;
    this._code = "";
    this._error = "";
    this._busy = false;
  }

  protected willUpdate(changed: PropertyValues): void {
    if (!this.hass || !this.admin) return;
    if (!this._loading) {
      this._loading = true;
      void this._load(this.hass);
    }
    if (this._coded !== this.config) {
      this._coded = this.config;
      void this._showCode(this.config);
    }
    if (changed.has("hass"))
      for (const [key, card] of this._cards) {
        try {
          if (card) card.hass = this.hass;
        } catch (e) {
          console.warn(e);
          this._cards.set(key, null); // one broken card must not stop the others
        }
      }
  }

  private async _load(hass: Hass): Promise<void> {
    const listed = await hass.callWS<{ url_path: string; title?: string }[]>({ type: "lovelace/dashboards/list" }).catch(() => []);
    const wanted: { path: string | null; title: string }[] = [
      ...listed.map((d) => ({ path: d.url_path, title: d.title || d.url_path })),
      { path: null, title: t("card_picker.main_dashboard") }, // last: it can be one of the others under a second name
    ];
    const configs = await Promise.all(
      wanted.map((d) => hass.callWS<{ views?: RawView[] }>({ type: "lovelace/config", url_path: d.path }).catch(() => null)) // a dashboard that builds itself has none
    );
    const seen = new Set<string>();
    const found: Dashboard[] = [];
    configs.forEach((config, i) => {
      const text = JSON.stringify(config?.views ?? []);
      if (seen.has(text)) return;
      seen.add(text);
      const views = (config?.views ?? []).map((v, n) => ({ title: v.title || t("card_picker.view_number", { number: n + 1 }), cards: cardsOf(v) })).filter((v) => v.cards.length);
      if (views.length) found.push({ title: wanted[i].title, views });
    });
    await cardHelpers(hass)
      .then((h) => (this._make = (c) => h.createCardElement(c)))
      .catch(() => undefined); // then the cards are listed by name only
    this._dashboards = found;
  }
  private _make?: (config: HaCardConfig) => HaCard;

  private async _showCode(config: string): Promise<void> {
    const typed = this._typed;
    const shown = config && this.hass ? await cardCode(this.hass, { config }).catch(() => null) : null;
    // what was typed meanwhile stays
    if (this._coded === config && this._typed === typed) this._code = shown?.code ?? "";
  }

  private _pick(config: string): void {
    this._picks += 1;
    this._error = "";
    this.dispatchEvent(new CustomEvent("card-pick", { detail: config, bubbles: true, composed: true }));
  }

  private async _useCode(): Promise<void> {
    if (!this.hass || this._busy) return;
    this._busy = true;
    this._error = "";
    const picks = this._picks;
    try {
      const { config } = await cardCode(this.hass, { code: this._code });
      if (this._picks === picks) this._pick(config); // a card selected meanwhile wins
    } catch (err) {
      this._error = errorMessage(err);
    } finally {
      this._busy = false;
    }
  }

  /** The card itself, small and not to be touched: it is only there to be recognised. */
  private _preview(config: HaCardConfig, key: string): HaCard | null | undefined {
    let card = this._cards.get(key);
    if (card === undefined && this._make) {
      try {
        card = this._make(config);
        card.hass = this.hass;
        this._cards.set(key, card);
      } catch {
        return undefined;
      }
    }
    return card;
  }

  private _show(dash: number, view: number): void {
    this._dash = dash;
    this._view = view;
    this._cards.clear(); // only the cards of the page shown stay alive
  }

  private _name(config: HaCardConfig): string {
    const entity = typeof config.entity === "string" ? friendlyName(this.hass, config.entity) : "";
    const name = config.title ?? config.name ?? config.heading ?? entity;
    const type = config.type.replace(/^custom:/, "");
    return typeof name === "string" && name ? `${name} (${type})` : type;
  }

  private _chosen(): string {
    try {
      return this.config ? this._name(JSON.parse(this.config) as HaCardConfig) : "";
    } catch {
      return "";
    }
  }

  render() {
    const chosen = this._chosen();
    const warning = opensSomething(this.config) ? html`<p class="warn" role="status">${t("card_picker.unlock_warning")}</p>` : nothing;
    const now = chosen ? html`<p class="now">${t("card_picker.chosen", { card: chosen })}</p>` : nothing;
    if (!this.admin) return html`${now}${warning}<p class="muted">${t("card_picker.only_admin")}</p>`;
    return html`${now}${warning}${this._renderChoice()}
      <details>
        <summary>${t("card_picker.advanced")}</summary>
        <label for="code">${t("card_picker.code")}</label>
        <textarea id="code" rows="8" spellcheck="false" ?readonly=${this._busy} .value=${this._code} @input=${(e: Event) => {
          this._typed += 1;
          this._code = (e.target as HTMLTextAreaElement).value;
        }}></textarea>
        <p class="muted">${t("card_picker.code_help")}</p>
        ${this._error ? html`<p class="error" role="alert">${this._error}</p>` : nothing}
        <button type="button" ?disabled=${this._busy || !this._code.trim()} @click=${() => this._useCode()}>${t("card_picker.use_code")}</button>
      </details>`;
  }

  private _renderChoice() {
    const all = this._dashboards;
    if (!all) return html`<p class="muted">${t("common.loading")}</p>`;
    if (!all.length) return html`<p class="muted">${t("card_picker.no_cards")}</p>`;
    const dash = all[this._dash] ?? all[0];
    const view = dash.views[this._view] ?? dash.views[0];
    return html`<p class="muted">${t("card_picker.select_a_card")}</p>
      <div class="where">
        <label>${t("card_picker.dashboard")}
          <select @change=${(e: Event) => this._show(Number((e.target as HTMLSelectElement).value), 0)}>
            ${all.map((d, i) => html`<option value=${i} ?selected=${d === dash}>${d.title}</option>`)}
          </select></label>
        <label>${t("card_picker.view")}
          <select @change=${(e: Event) => this._show(this._dash, Number((e.target as HTMLSelectElement).value))}>
            ${dash.views.map((v, i) => html`<option value=${i} ?selected=${v === view}>${v.title}</option>`)}
          </select></label>
      </div>
      <div class="cards">
        ${view.cards.map((c, i) => {
          const text = JSON.stringify(c);
          const on = text === this.config;
          return html`<div class="card ${on ? "on" : ""}">
            <div class="look" inert>${this._preview(c, `${i}:${text}`) ?? nothing}</div>
            <div class="name">${this._name(c)}</div>
            <button type="button" class="over" aria-pressed=${on} aria-label=${t("card_picker.use_card", { card: this._name(c) })} @click=${() => this._pick(text)}></button>
          </div>`;
        })}
      </div>`;
  }

  static styles = css`
    :host {
      display: block;
      font-size: 15px;
    }
    * {
      box-sizing: border-box;
    }
    p {
      margin: 0 0 8px;
    }
    .muted,
    label {
      color: var(--secondary-text-color);
    }
    .now {
      font-weight: 600;
      overflow-wrap: anywhere;
    }
    .error {
      color: var(--error-color, #db4437);
    }
    .warn {
      padding: 8px 12px;
      border-radius: 10px;
      border: 1px solid var(--warning-color, #ffa600);
      background: color-mix(in srgb, var(--warning-color, #ffa600) 18%, transparent);
    }
    .where {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
      gap: 8px;
      margin-bottom: 10px;
    }
    .where label {
      display: grid;
      gap: 4px;
    }
    select,
    textarea,
    button {
      font: inherit;
      min-height: 40px;
      padding: 8px 10px;
      color: var(--primary-text-color);
      background: var(--card-background-color, transparent);
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      width: 100%;
    }
    button {
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    textarea {
      font-family: monospace;
      margin-top: 4px;
    }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
      gap: 10px;
      max-height: 46vh;
      overflow: auto;
      padding: 3px;
    }
    .card {
      position: relative;
      display: flex;
      flex-direction: column;
      border: 1px solid var(--divider-color);
      border-radius: 12px;
      overflow: hidden;
    }
    .card.on {
      outline: 3px solid var(--boopli-accent, var(--primary-color));
    }
    .look {
      height: 130px;
      overflow: hidden;
    }
    .look > * {
      display: block;
    }
    .name {
      padding: 6px 10px;
      margin-top: auto;
      border-top: 1px solid var(--divider-color);
      overflow-wrap: anywhere;
    }
    /* the whole card is the button; the card itself cannot be touched */
    .over {
      position: absolute;
      inset: 0;
      height: 100%;
      border: 0;
      border-radius: 12px;
      background: transparent;
    }
    .over:hover {
      background: color-mix(in srgb, var(--boopli-accent, var(--primary-color)) 14%, transparent);
    }
    .over:focus-visible {
      outline: 3px solid var(--boopli-accent, var(--primary-color));
      outline-offset: -3px;
    }
    details {
      margin: 12px 0 4px;
    }
    summary {
      cursor: pointer;
      padding: 6px 0;
    }
  `;
}
customElements.define("boopli-card-picker", BoopliCardPicker);
