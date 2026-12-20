import { LitElement, html, css, nothing } from "lit";
import { entityIds, friendlyName } from "./helpers";
import { sharedStyles } from "./styles";
import type { ButtonCfg, ButtonDoes, Hass } from "./types";
import { t } from "./i18n";

/** Entities a button can be: an event entity (Zigbee buttons), a helper button or a device button. */
export const BUTTON_DOMAINS = ["event", "input_button", "button"];
export const BUTTONS_MAX = 10; // the same as in the integration

/** The press types an event entity reports ("single", "double", ...), for quick picks. */
export function pressTypes(hass: Hass | undefined, entityId: string): string[] {
  const types = hass?.states[entityId]?.attributes?.event_types;
  return Array.isArray(types) ? types.map(String) : [];
}

/** A short line for one general button: "Kitchen button (double): snooze". */
export function describeButton(hass: Hass | undefined, b: ButtonCfg): string {
  const name = friendlyName(hass, b.entity_id);
  const does = b.does === "snooze" ? t("buttons.does_snooze_short") : t("buttons.does_done_short");
  return b.press ? t("buttons.summary_press", { name, press: b.press, does }) : t("buttons.summary_any", { name, does });
}

/**
 * The general buttons of Settings: each press marks the step Boopli is nudging about as done, or snoozes it.
 * Emits `settings-patch` with `{ buttons }`.
 */
export class BoopliButtons extends LitElement {
  static properties = {
    hass: { attribute: false },
    buttons: { attribute: false },
  };

  declare hass?: Hass;
  declare buttons: ButtonCfg[];

  constructor() {
    super();
    this.buttons = [];
  }

  private _emit(buttons: ButtonCfg[]): void {
    this.dispatchEvent(new CustomEvent("settings-patch", { detail: { buttons }, bubbles: true, composed: true }));
  }

  private _patch(index: number, patch: Partial<ButtonCfg>): void {
    this._emit(this.buttons.map((b, i) => (i === index ? { ...b, ...patch } : b)));
  }

  private _add(): void {
    this._emit([...this.buttons, { entity_id: "", press: "", does: "done" }]);
  }

  private _remove(index: number): void {
    this._emit(this.buttons.filter((_, i) => i !== index));
  }

  private _renderOne(b: ButtonCfg, index: number) {
    const current = b.entity_id ? this.hass?.states[b.entity_id] : undefined;
    const types = pressTypes(this.hass, b.entity_id);
    const does: { value: ButtonDoes; label: string }[] = [
      { value: "done", label: t("buttons.does_done") },
      { value: "snooze", label: t("buttons.does_snooze") },
    ];
    return html`<div class="button-row">
      <div class="head">
        <b>${b.entity_id ? friendlyName(this.hass, b.entity_id) : t("buttons.new_button")}</b>
        <button type="button" aria-label=${t("common.remove")} @click=${() => this._remove(index)}>✕</button>
      </div>
      <div class="field">
        <label for="btn-${index}-entity">${t("triggers.which_button")}</label>
        <input
          id="btn-${index}-entity"
          list="general-buttons-list"
          placeholder=${t("triggers.start_typing_a_name_for_example_2")}
          .value=${b.entity_id}
          @change=${(e: Event) => this._patch(index, { entity_id: (e.target as HTMLInputElement).value.trim() })}
        />
        ${b.entity_id && !current ? html`<div class="warn small">${t("triggers.not_found_right_now_check_the")}</div>` : nothing}
      </div>
      <div class="field">
        <label for="btn-${index}-press">${t("triggers.only_this_kind_of_press_empty")}</label>
        <input
          id="btn-${index}-press"
          placeholder=${t("triggers.for_example_single_or_double")}
          .value=${b.press}
          @input=${(e: Event) => this._patch(index, { press: (e.target as HTMLInputElement).value.trim() })}
        />
        ${types.length
          ? html`<div class="chips">
              ${types.map(
                (p) => html`<button type="button" class="chip ${b.press === p ? "on" : ""}" @click=${() => this._patch(index, { press: p })}>
                  ${p}
                </button>`
              )}
            </div>`
          : nothing}
      </div>
      <div class="field" role="radiogroup" aria-labelledby="btn-${index}-does">
        <label id="btn-${index}-does">${t("buttons.a_press")}</label>
        ${does.map(
          (c) => html`<label class="inline">
            <input type="radio" name="does-${index}" .checked=${b.does === c.value} @change=${() => this._patch(index, { does: c.value })} />
            ${c.label}
          </label>`
        )}
      </div>
    </div>`;
  }

  render() {
    return html`
      <datalist id="general-buttons-list">
        ${entityIds(this.hass, BUTTON_DOMAINS).map((id) => html`<option value=${id}>${friendlyName(this.hass, id)}</option>`)}
      </datalist>
      <p class="muted small">${t("buttons.intro")}</p>
      <p class="muted small">${t("buttons.which_step")}</p>
      ${this.buttons.length === 0 ? html`<p class="muted small">${t("buttons.none_yet")}</p>` : this.buttons.map((b, i) => this._renderOne(b, i))}
      ${this.buttons.length < BUTTONS_MAX
        ? html`<button type="button" class="chip" @click=${() => this._add()}>${t("buttons.add_a_button")}</button>`
        : nothing}
    `;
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
      .button-row {
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        padding: 10px;
        margin: 8px 0;
      }
      .head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      .head button {
        padding: 2px 10px;
        min-height: 32px;
      }
      .field {
        margin: 10px 0;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 6px;
      }
      label.inline {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 16px;
        color: var(--primary-text-color);
        margin: 8px 0 4px;
      }
      label.inline input {
        width: auto;
        min-height: 0;
      }
    `,
  ];
}

customElements.define("boopli-buttons", BoopliButtons);
