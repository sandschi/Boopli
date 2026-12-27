import { LitElement, html, css, nothing, type PropertyValues } from "lit";
import { errorMessage, listButtonDevices, listenToButton } from "./api";
import { buttonEntities, buttonName, deviceHint, pressLabel, pressTypes } from "./button-names";
import { sharedStyles } from "./styles";
import type { ButtonDevice, ButtonSource, Hass } from "./types";
import { t } from "./i18n";

const LISTEN_SECONDS = 60;

/**
 * Pick a button and the kind of press: entities, and remotes that have no entity (many Zigbee2MQTT and ZHA ones).
 * "Detect by pressing" fills in the press. Emits `button-change` with { entity_id, device_id, press }.
 */
export class BoopliButtonPicker extends LitElement {
  static properties = {
    hass: { attribute: false },
    value: { attribute: false },
    _devices: { state: true },
    _listening: { state: true },
    _note: { state: true },
  };

  declare hass?: Hass;
  declare value: ButtonSource;
  declare _devices?: ButtonDevice[]; // undefined until the list is there
  declare _listening: boolean;
  declare _note: string;
  private _stop?: () => void;
  private _timer?: number;
  private _kept = ""; // the press before the last pick: still offered when the button itself cannot name its presses
  private _round = 0; // each start and stop of listening is a new round: late answers of an old one are ignored

  constructor() {
    super();
    this.value = { entity_id: "", device_id: "", press: "" };
    this._listening = false;
    this._note = "";
  }

  connectedCallback(): void {
    super.connectedCallback();
    void this._load();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._stopListening();
  }

  willUpdate(changed: PropertyValues<this>): void {
    // An entry above was removed and this row now shows another button: a press must not land there.
    const old = changed.get("value");
    if (!old) return;
    const key = (v: ButtonSource) => [v.entity_id, v.device_id ?? "", v.press].join("\n");
    if (key(old) === key(this.value)) return;
    this._stopListening();
    this._note = "";
    if (old.entity_id !== this.value.entity_id || (old.device_id ?? "") !== (this.value.device_id ?? "")) this._kept = "";
  }

  private async _load(): Promise<void> {
    if (!this.hass) return;
    try {
      this._devices = await listButtonDevices(this.hass);
    } catch {
      this._devices ??= []; // the buttons with an entity can still be picked
    }
  }

  private _emit(value: ButtonSource): void {
    this.dispatchEvent(new CustomEvent("button-change", { detail: value, bubbles: true, composed: true }));
  }

  private _pick(choice: string): void {
    this._stopListening();
    this._note = "";
    const id = choice.slice(2);
    this._emit({ entity_id: choice.startsWith("e:") ? id : "", device_id: choice.startsWith("d:") ? id : "", press: "" });
  }

  private _pickPress(press: string): void {
    this._stopListening();
    this._note = "";
    this._kept = this.value.press || this._kept;
    this._emit({ entity_id: this.value.entity_id, device_id: this.value.device_id ?? "", press });
  }

  // --- press it now -----------------------------------------------------------

  private _stopListening(): void {
    this._round++;
    window.clearTimeout(this._timer);
    this._stop?.();
    this._stop = undefined;
    this._listening = false;
  }

  private async _listen(): Promise<void> {
    if (!this.hass) return;
    this._stopListening();
    this._note = "";
    this._listening = true;
    const round = this._round;
    try {
      const stop = await listenToButton(this.hass, this.value, (press) => {
        if (round === this._round && press) this._pickPress(press);
      });
      if (round !== this._round) {
        stop();
        return;
      }
      this._stop = stop;
      this._timer = window.setTimeout(() => {
        this._stopListening();
        this._note = t("buttons.heard_nothing");
      }, LISTEN_SECONDS * 1000);
    } catch (err) {
      if (round !== this._round) return;
      this._stopListening();
      this._note = errorMessage(err);
    }
  }

  // --- rendering --------------------------------------------------------------

  render() {
    const v = this.value;
    const device = v.device_id ? this._devices?.find((d) => d.device_id === v.device_id) : undefined;
    const current = v.device_id ? `d:${v.device_id}` : v.entity_id ? `e:${v.entity_id}` : "";
    const devices = this._devices ?? [];
    const hint = (d: ButtonDevice) =>
      deviceHint(this.hass, d.device_id, devices.filter((o) => o.name === d.name).map((o) => o.device_id));
    const options = [
      ...buttonEntities(this.hass).map((id) => ({ value: `e:${id}`, name: buttonName(this.hass, { entity_id: id, press: "" }), id })),
      ...devices.map((d) => ({ value: `d:${d.device_id}`, name: d.name, id: hint(d) })),
    ].sort((a, b) => a.name.localeCompare(b.name));
    if (current && !options.some((o) => o.value === current))
      options.unshift({ value: current, name: buttonName(this.hass, v), id: v.entity_id || (v.device_id ?? "") });
    const twice = (name: string) => options.filter((o) => o.name === name).length > 1;
    const missing = v.device_id ? this._devices !== undefined && !device : !!v.entity_id && !this.hass?.states[v.entity_id];

    const presses = v.device_id ? (device?.presses ?? []) : pressTypes(this.hass, v.entity_id);
    const shown = [...new Set([...presses, this._kept, v.press])].filter((p) => p);

    return html`
      <div class="field">
        <label for="button">${t("triggers.which_button")}</label>
        <select id="button" @change=${(e: Event) => this._pick((e.target as HTMLSelectElement).value)}>
          <option value="" .selected=${!current}>${t("buttons.pick_a_button")}</option>
          ${options.map(
            (o) => html`<option value=${o.value} .selected=${o.value === current}>${twice(o.name) ? `${o.name} (${o.id})` : o.name}</option>`
          )}
        </select>
        ${missing ? html`<div class="warn small">${t("buttons.not_found")}</div>` : nothing}
        ${current
          ? nothing
          : html`<div class="muted small">
              ${t("buttons.not_in_the_list")}
              <button type="button" class="chip" @click=${() => this._load()}>${t("buttons.refresh")}</button>
            </div>`}
      </div>
      ${shown.length
        ? html`<div class="field" role="group" aria-labelledby="press">
            <label id="press">${t("buttons.which_press")}</label>
            <div class="chips">
              ${v.device_id ? nothing : this._chip("", t("buttons.any_press"))} ${shown.map((p) => this._chip(p, pressLabel(p, shown)))}
            </div>
            <div class="detect">
              ${this._listening
                ? html`<span role="status">${t("buttons.press_now")}</span>
                    <button type="button" @click=${() => this._stopListening()}>${t("common.cancel")}</button>`
                : html`<button type="button" @click=${() => this._listen()}>${t("buttons.detect")}</button>`}
            </div>
            ${this._note ? html`<div class="warn small" role="status">${this._note}</div>` : nothing}
          </div>`
        : nothing}
    `;
  }

  private _chip(press: string, label: string) {
    const on = this.value.press === press;
    return html`<button type="button" class="chip ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} @click=${() => this._pickPress(press)}>
      ${label}
    </button>`;
  }

  static styles = [
    sharedStyles,
    css`
      .small {
        font-size: 15px;
      }
      .warn {
        color: var(--warning-color, #b26a00);
      }
      .field {
        margin: 10px 0;
      }
      .field > .small {
        margin-top: 6px;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 6px;
      }
      .detect {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-top: 10px;
      }
    `,
  ];
}

customElements.define("boopli-button-picker", BoopliButtonPicker);
