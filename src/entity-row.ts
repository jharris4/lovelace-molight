import { css, html, nothing } from "lit";
import { checkOptions, LightElement } from "./light-element.ts";
import type { RowOptions } from "./row-text.ts";

interface RowConfig extends RowOptions {
  entity: string;
  [key: string]: unknown;
}

class MolightEntityRow extends LightElement {
  static properties = {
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

  declare _config?: RowConfig;

  protected get _entityId(): string | undefined {
    return this._config?.entity;
  }

  protected get _options(): RowOptions | undefined {
    return this._config;
  }

  setConfig(config: Partial<RowConfig>): void {
    const { entity, show_brightness = true } = config;
    if (typeof entity !== "string" || !entity) throw new Error("Set an entity");
    const options = checkOptions(config);
    if (typeof show_brightness !== "boolean") {
      throw new Error("show_brightness must be true or false");
    }
    this._config = { ...config, entity, show_brightness, ...options };
  }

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
}

customElements.define("molight-entity-row", MolightEntityRow);
