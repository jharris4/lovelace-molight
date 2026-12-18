import type { HomeAssistant } from "custom-card-helpers";
import { css, html, nothing } from "lit";
import { checkOptions, LightElement } from "./light-element.ts";
import type { RowOptions } from "./row-text.ts";

const TYPE = "molight-card-feature";

/** What the card says it is about. */
interface FeatureContext {
  entity_id?: string;
  area_id?: string;
}

interface FeatureConfig {
  type: string;
  info?: unknown;
  extend?: unknown;
}

const LABELS: Record<string, string> = {
  info: "Show",
  extend: "Minutes that the button adds",
};

const HELPERS: Record<string, string> = {
  extend: "Leave empty for no button. The button needs the first choice above.",
};

/** The line and the button of a MoLight light, as a strip under a tile card. */
class MolightCardFeature extends LightElement {
  static properties = {
    context: { attribute: false },
    _config: { state: true },
  };

  static styles = css`
    :host {
      display: flex;
      align-items: center;
      gap: 8px;
      box-sizing: border-box;
      /* A light with nothing to say keeps the strip, as the card has counted its rows. */
      height: var(--feature-height, 42px);
      /* A tap beside the button is a tap on the card. The card sets "auto" from outside. */
      pointer-events: none !important;
    }
    .line {
      flex: 1;
      min-width: 0;
      /* Half a section is too narrow for a long line beside the button, so it may take two. */
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      text-wrap: balance;
      /* The tile's own second line. */
      color: var(--ha-tile-info-secondary-color, var(--primary-text-color));
      font-size: var(--ha-font-size-s, 12px);
      line-height: var(--ha-line-height-condensed, 1.2);
      letter-spacing: 0.4px;
    }
    /* The look of the buttons in Home Assistant's own features. */
    .extend {
      position: relative;
      z-index: 0;
      flex: none;
      overflow: hidden;
      box-sizing: border-box;
      margin: 0;
      padding: 0 12px;
      min-width: 56px;
      height: 100%;
      border: none;
      border-radius: var(--feature-border-radius, 12px);
      outline: none;
      background: none;
      color: var(--primary-text-color);
      font: inherit;
      font-size: var(--ha-font-size-m, 14px);
      font-weight: var(--ha-font-weight-medium, 500);
      white-space: nowrap;
      cursor: pointer;
      pointer-events: auto;
      -webkit-tap-highlight-color: transparent;
      transition: box-shadow 180ms ease-in-out;
    }
    .extend::before {
      content: "";
      position: absolute;
      z-index: -1;
      inset: 0;
      background-color: var(--disabled-color);
      opacity: 0.2;
      transition: opacity 180ms ease-in-out;
    }
    .extend:focus-visible {
      box-shadow: 0 0 0 2px var(--secondary-text-color);
    }
    .extend:active::before {
      opacity: 0.4;
    }
    /* On a touch screen, a hover look would stay after the tap. */
    @media (hover: hover) {
      .extend:hover::before {
        opacity: 0.3;
      }
    }
  `;

  declare context?: FeatureContext;
  declare _config?: RowOptions;

  static getStubConfig(): FeatureConfig {
    return { type: `custom:${TYPE}` };
  }

  /** The form that the card editor shows for the feature. */
  static getConfigForm() {
    return {
      schema: [
        {
          name: "info",
          default: "status",
          selector: {
            select: {
              mode: "dropdown",
              options: [
                { value: "status", label: "What the light is doing" },
                { value: "reason", label: "Why it last turned on or off" },
              ],
            },
          },
        },
        {
          name: "extend",
          selector: {
            number: { min: 1, max: 1440, step: 1, mode: "box", unit_of_measurement: "min" },
          },
        },
      ],
      computeLabel: ({ name }: { name: string }) => LABELS[name],
      computeHelper: ({ name }: { name: string }) => HELPERS[name],
    };
  }

  protected get _entityId(): string | undefined {
    return this.context?.entity_id;
  }

  protected get _options(): RowOptions | undefined {
    return this._config;
  }

  setConfig(config: FeatureConfig): void {
    if (!config) throw new Error("Invalid configuration");
    // The tile shows the brightness itself.
    this._config = { ...checkOptions(config), show_brightness: false };
  }

  protected render() {
    const { hass, _entityId: entityId, _text: text, _button: button } = this;
    // The tile already says that a light is unavailable.
    const shown = entityId && hass?.states[entityId]?.state !== "unavailable" ? text?.line : "";
    // "7:55 PM" stays together when the line wraps.
    const line = shown?.replace(/ (?=[AP]M$)/, "\u00a0");
    return html`
      <span class="line">${line}</span>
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
    `;
  }
}

customElements.define(TYPE, MolightCardFeature);

interface FeatureEntry {
  type: string;
  name: string;
  isSupported: (hass: HomeAssistant, context: FeatureContext) => boolean;
  configurable: boolean;
}

const features = ((window as { customCardFeatures?: FeatureEntry[] }).customCardFeatures ??= []);
features.push({
  type: TYPE,
  name: "MoLight status",
  // Only a MoLight light has the attribute. Without it there is nothing to show.
  isSupported: (hass, context) =>
    context.entity_id !== undefined &&
    hass.states[context.entity_id]?.attributes.molight_state !== undefined,
  configurable: true,
});
