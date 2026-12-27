import { LitElement, html, css, nothing } from "lit";
import "./boopli-button-picker";
import { buttonName, pressLabel } from "./button-names";
import { sharedStyles } from "./styles";
import type { ButtonCfg, ButtonDoes, ButtonSource, Hass } from "./types";
import { t } from "./i18n";

export const BUTTONS_MAX = 10; // the same as in the integration

/** A short line for one general button: "Kitchen button (double): snooze". */
export function describeButton(hass: Hass | undefined, b: ButtonCfg): string {
  const name = buttonName(hass, b);
  const does = b.does === "snooze" ? t("buttons.does_snooze_short") : t("buttons.does_done_short");
  return b.press ? t("buttons.summary_press", { name, press: pressLabel(b.press), does }) : t("buttons.summary_any", { name, does });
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
    this._emit([...this.buttons, { entity_id: "", device_id: "", press: "", does: "done" }]);
  }

  private _remove(index: number): void {
    this._emit(this.buttons.filter((_, i) => i !== index));
  }

  private _renderOne(b: ButtonCfg, index: number) {
    const does: { value: ButtonDoes; label: string }[] = [
      { value: "done", label: t("buttons.does_done") },
      { value: "snooze", label: t("buttons.does_snooze") },
    ];
    return html`<div class="button-row">
      <div class="head">
        <b>${b.entity_id || b.device_id ? buttonName(this.hass, b) : t("buttons.new_button")}</b>
        <button type="button" aria-label=${t("common.remove")} @click=${() => this._remove(index)}>✕</button>
      </div>
      <boopli-button-picker
        .hass=${this.hass}
        .value=${b}
        @button-change=${(e: CustomEvent<ButtonSource>) => this._patch(index, e.detail)}
      ></boopli-button-picker>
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
