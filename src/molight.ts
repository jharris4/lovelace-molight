import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import {
  clockFormat,
  extendButton,
  rowText,
  type ExtendButton,
  type RowOptions,
  type RowText,
} from "./row-text.ts";

interface RowConfig extends RowOptions {
  entity: string;
  [key: string]: unknown;
}

// What Home Assistant's own rows watch, besides the entity's state, and the actions for the button.
const WATCHED: (keyof HomeAssistant)[] = [
  "connected",
  "config",
  "themes",
  "locale",
  "localize",
  "formatEntityName",
  "formatEntityState",
  "services",
];

class MolightEntityRow extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  static styles = css`
    :host {
      display: flex;
      align-items: center;
      /* The height of a row with a second line, so a list does not shift. */
      min-height: 45px;
    }
    hui-generic-entity-row {
      flex: 1;
      min-width: 0;
    }
    .control {
      display: flex;
      align-items: center;
    }
    .brightness {
      margin-inline-end: 8px;
      color: var(--secondary-text-color);
      white-space: nowrap;
    }
    .extend {
      position: relative;
      margin: 0;
      margin-inline-end: 8px;
      padding: 0 7px;
      height: 28px;
      border: 1px solid var(--divider-color);
      border-radius: 14px;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-size: 12px;
      white-space: nowrap;
      cursor: pointer;
    }
    .extend:active {
      background: var(--divider-color);
    }
    /* On a touch screen, a hover look would stay after the tap. */
    @media (hover: hover) {
      .extend:hover {
        background: var(--divider-color);
      }
    }
    /* A finger needs more room than the button takes. */
    .extend::after {
      content: "";
      position: absolute;
      inset: -8px -4px;
    }
  `;

  declare hass?: HomeAssistant;
  declare _config?: RowConfig;
  private _text?: RowText;
  private _button?: ExtendButton;
  private _timer?: ReturnType<typeof setTimeout>;

  setConfig(config: Partial<RowConfig>): void {
    const { entity, info = "status", show_brightness = true, extend } = config;
    if (typeof entity !== "string" || !entity) throw new Error("Set an entity");
    if (info !== "status" && info !== "reason") throw new Error("info must be status or reason");
    if (typeof show_brightness !== "boolean") {
      throw new Error("show_brightness must be true or false");
    }
    if (extend !== undefined) {
      if (!Number.isInteger(extend) || extend < 1 || extend > 1440) {
        throw new Error("extend must be a whole number of minutes from 1 to 1440");
      }
      if (info === "reason") throw new Error("extend needs info: status, which shows the timer");
    }
    this._config = { ...config, entity, info, show_brightness, extend };
  }

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this._refresh);
    this._refresh();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener("visibilitychange", this._refresh);
    clearTimeout(this._timer);
  }

  // A phone stops timers while it sleeps, so the row also refreshes when the page is shown again.
  private _refresh = (): void => this.requestUpdate();

  protected shouldUpdate(changed: PropertyValues): boolean {
    const before = changed.get("hass") as HomeAssistant | undefined;
    const { hass, _config: config } = this;
    if (changed.size !== 1 || !before || !hass || !config) return true;
    return (
      before.states[config.entity] !== hass.states[config.entity] ||
      WATCHED.some((key) => before[key] !== hass[key])
    );
  }

  protected willUpdate(): void {
    const { hass, _config: config } = this;
    const entity = config && hass?.states[config.entity];
    const now = Date.now();
    this._text =
      entity && rowText(entity, config, now, clockFormat(hass?.locale, hass?.config?.time_zone));
    this._button = entity && extendButton(entity, config, hass.services, now);
  }

  private _extend = (): void => {
    const { hass, _config: config } = this;
    if (!hass || !config) return;
    hass
      .callService(
        "molight",
        "extend_timer",
        { duration: { minutes: config.extend } },
        { entity_id: config.entity },
      )
      .catch(() => {}); // Home Assistant has already shown the error.
  };

  protected render() {
    const { hass, _config: config, _text: text, _button: button } = this;
    if (!hass || !config) return nothing;
    // Without an entity, Home Assistant's row shows its own "not found" warning.
    return html`
      <hui-generic-entity-row
        .hass=${hass}
        .config=${config}
        .secondaryText=${text?.line || undefined}
        .catchInteraction=${false}
      >
        ${text
          ? html`<div class="control">
              ${button
                ? html`<button
                    class="extend"
                    type="button"
                    aria-label=${button.name}
                    @click=${this._extend}
                  >
                    ${button.label}
                  </button>`
                : nothing}
              ${text.brightness
                ? html`<span class="brightness">${text.brightness}</span>`
                : nothing}
              <ha-entity-toggle
                .hass=${hass}
                .stateObj=${hass.states[config.entity]}
              ></ha-entity-toggle>
            </div>`
          : nothing}
      </hui-generic-entity-row>
    `;
  }

  protected updated(): void {
    clearTimeout(this._timer);
    const refreshIn = this._text?.refreshIn;
    if (refreshIn !== undefined && this.isConnected) {
      this._timer = setTimeout(this._refresh, refreshIn);
    }
  }
}

customElements.define("molight-entity-row", MolightEntityRow);
