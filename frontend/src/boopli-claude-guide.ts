import { LitElement, html, css, nothing } from "lit";
import { routineHost, routinePrompt } from "./claude";
import { sharedStyles } from "./styles";
import type { Snapshot } from "./types";
import { t, rich } from "./i18n";

/**
 * The steps that set up the routine on claude.ai, with the instructions to paste (and a copy button)
 * and the host name to allow. One place for the setup wizard and for Settings, so the steps are the
 * same wherever the person looks.
 */
export class BoopliClaudeGuide extends LitElement {
  static properties = {
    snapshot: { attribute: false },
    haUrl: { type: String }, // the address typed in the settings for Claude's answer (empty: the one Home Assistant reports)
    _note: { state: true },
  };

  declare snapshot?: Snapshot;
  declare haUrl: string;
  declare _note: string;

  constructor() {
    super();
    this.haUrl = "";
    this._note = "";
  }

  private async _copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(routinePrompt());
      this._note = t("wizard.copied");
    } catch {
      this._note = t("wizard.your_browser_did_not_allow_copying");
    }
  }

  render() {
    // A saved address that was cleared here but not saved yet: the reported host is still the old one, so show none.
    const cleared = !this.haUrl.trim() && !!this.snapshot?.settings?.ai?.claude_ha_url?.trim();
    const host = cleared ? "" : routineHost(this.haUrl, this.snapshot);
    return html`
      <p>${rich("wizard.do_this_once_on_claude_ai")}</p>
      <ol class="how">
        <li>${rich("wizard.make_a_new_routine_name_it", { item: t("wizard.boopli") })}</li>
        <li>
          ${t("wizard.paste_this_as_its_instructions")}
          <textarea class="code" rows="6" readonly aria-label=${t("wizard.routine_instructions")} .value=${routinePrompt()}></textarea>
          <div class="actions">
            <button type="button" @click=${() => this._copy()}>${t("wizard.copy_the_instructions")}</button>
          </div>
          ${this._note ? html`<div class="note muted small" role="status">${this._note}</div>` : nothing}
        </li>
        <li>
          ${rich("wizard.make_an_environment")}
          ${host ? html`<code>${host}</code>` : html`${rich("wizard.home_assistant_address_unknown")}`}
        </li>
        <li>${rich("wizard.add_an_to_the_routine_and", { item: t("wizard.api_trigger"), item2: t("wizard.generate_token") })}</li>
        <li>${rich("wizard.leave_every_connector_gmail_calendar_and", { item: t("wizard.off") })}</li>
      </ol>
      <p class="muted small">${t("wizard.claudes_screens_change_now_and_then")}</p>
    `;
  }

  static styles = [
    sharedStyles,
    css`
      p {
        margin: 6px 0 10px;
      }
      .small {
        font-size: 15px;
      }
      ol.how {
        padding-left: 22px;
        max-width: 760px;
      }
      ol.how li {
        margin: 10px 0;
      }
      textarea.code {
        display: block;
        width: 100%;
        margin-top: 6px;
        font-family: monospace;
        font-size: 14px;
        color: var(--primary-text-color);
        background: var(--secondary-background-color);
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        padding: 8px 10px;
      }
      .actions {
        margin-top: 8px;
      }
      .actions button {
        min-width: 84px;
        min-height: 46px;
      }
      code {
        overflow-wrap: anywhere;
      }
      .note {
        margin: 6px 0;
      }
    `,
  ];
}

customElements.define("boopli-claude-guide", BoopliClaudeGuide);
