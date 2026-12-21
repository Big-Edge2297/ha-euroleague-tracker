import { clubCode } from "./clubs";
/**
 * Tile card features for a team's Game sensor: small rows under a Home
 * Assistant tile card, for people who don't want the full card.
 *
 * - "EuroLeague score": the live score with the quarter and clock, or the
 *   last result after the game.
 * - "EuroLeague next game": the opponent, tip-off time and countdown.
 *
 * Both read only the Game sensor's own attributes.
 */
import { LitElement, css, html, nothing } from "lit";
import { kickoffIn } from "./format";

type Attrs = Record<string, any>;

export const DOMAIN = "euroleague_tracker";
export const ATTRIBUTION_PREFIX = "Data provided by the EuroLeague API";

/** A Game sensor of this integration (by the entity registry, or by its attributes). */
export function isGameSensor(hass: any, entityId: string | undefined): boolean {
  if (!entityId?.startsWith("sensor.")) return false;
  const reg = hass?.entities?.[entityId];
  if (reg?.platform)
    return reg.platform === DOMAIN && reg.translation_key === "game";
  const a = hass?.states?.[entityId]?.attributes ?? {};
  return (
    String(a.attribution ?? "").startsWith(ATTRIBUTION_PREFIX) &&
    "game_code" in a
  );
}

/** Home Assistant gives a feature its entity as `context` (2024.12+) or `stateObj` (before). */
function entityOf(el: {
  context?: Attrs;
  stateObj?: Attrs;
}): string | undefined {
  return el.context?.entity_id ?? el.stateObj?.entity_id;
}

/** "OLY 63 – 58 ASV" (home side first), the quarter and clock while live. */
export function scoreLine(
  state: string,
  a: Attrs,
): { main: string; sub: string } | null {
  if (state === "IN" || state === "POST") {
    if (a.team_score == null || a.opponent_score == null) return null;
    const home = a.team_homeaway !== "away";
    const [l, ls, r, rs] = home
      ? [clubCode(a.team_abbr), a.team_score, clubCode(a.opponent_abbr), a.opponent_score]
      : [clubCode(a.opponent_abbr), a.opponent_score, clubCode(a.team_abbr), a.team_score];
    const sub =
      state === "IN"
        ? (a.clock ?? "Live")
        : `${a.team_winner ? "Won" : "Lost"} · ${a.clock ?? "Final"}`;
    return { main: `${l} ${ls} – ${rs} ${r}`, sub };
  }
  return null;
}

/** "vs ASV · Fri 21:15" and "in 5 days", for the team's next game. */
export function nextLine(
  state: string,
  a: Attrs,
  now: Date,
  lang?: string,
  tz?: string,
  timeFormat?: string,
): { main: string; sub: string } | null {
  // Before tip-off it is this game; afterwards the one the sensor lists next.
  const g: Attrs =
    state === "PRE"
      ? {
          opponent_abbr: a.opponent_abbr,
          homeaway: a.team_homeaway,
          date: a.date,
        }
      : (a.next_game ?? {});
  if (!g.opponent_abbr || !g.date) return null;
  const when = formatter(lang, tz, timeFormat).format(new Date(g.date));
  return {
    main: `${g.homeaway === "away" ? "@" : "vs"} ${clubCode(g.opponent_abbr)} · ${when}`,
    sub: kickoffIn(g.date, now, tz),
  };
}

const formatters = new Map<string, Intl.DateTimeFormat>();

/** "Thu 19:45": one formatter per language, time zone and clock style, built once. */
function formatter(lang: string | undefined, tz: string | undefined, timeFormat: string | undefined): Intl.DateTimeFormat {
  const key = `${lang}|${tz ?? ""}|${timeFormat ?? ""}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(lang, {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      timeZone: tz,
      hour12: timeFormat === "12" ? true : timeFormat === "24" ? false : undefined,
    });
    formatters.set(key, f);
  }
  return f;
}

abstract class FeatureBase extends LitElement {
  static properties = {
    hass: { attribute: false },
    context: { attribute: false },
    stateObj: { attribute: false },
  };

  hass: any;
  context?: Attrs;
  stateObj?: Attrs;

  setConfig(config: Attrs): void {
    if (!config) throw new Error("Invalid configuration");
  }

  static getStubConfig() {
    return {};
  }

  protected abstract line(
    state: string,
    a: Attrs,
  ): { main: string; sub: string } | null;

  /** Home Assistant sets hass on every change anywhere: redraw only for this entity's. */
  protected shouldUpdate(changed: Map<PropertyKey, unknown>): boolean {
    if (changed.size !== 1 || !changed.has("hass")) return true;
    const id = entityOf(this);
    const old = changed.get("hass") as any;
    return (
      !old ||
      !id ||
      old.states?.[id] !== this.hass?.states?.[id] ||
      old.locale !== this.hass?.locale ||
      old.config !== this.hass?.config
    );
  }

  protected render() {
    const id = entityOf(this);
    const st = id ? this.hass?.states?.[id] : undefined;
    if (!st) return nothing;
    const line = this.line(st.state, st.attributes ?? {});
    if (!line) return nothing;
    const live =
      st.state === "IN" &&
      this.localName === "euroleague-tracker-score-feature";
    return html`<div class="row">
      ${live ? html`<span class="dot" aria-hidden="true"></span>` : nothing}
      <span class="main">${line.main}</span>
      ${line.sub ? html`<span class="sub">${line.sub}</span>` : nothing}
    </div>`;
  }

  static styles = css`
    :host {
      display: block;
      height: var(--feature-height, 42px);
    }
    .row {
      height: 100%;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 12px;
      border-radius: var(--feature-border-radius, 12px);
      background: var(
        --ha-color-fill-neutral-quiet-resting,
        rgba(127, 127, 127, 0.12)
      );
      font-size: 14px;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
    }
    .main {
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sub {
      margin-left: auto;
      color: var(--secondary-text-color);
      flex: none;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--error-color, #db4437);
      flex: none;
    }
  `;
}

export class EuroLeagueScoreFeature extends FeatureBase {
  protected line(state: string, a: Attrs) {
    return scoreLine(state, a);
  }
}

export class EuroLeagueNextGameFeature extends FeatureBase {
  protected line(state: string, a: Attrs) {
    // The same language, time zone and clock as the card.
    const locale = this.hass?.locale ?? {};
    const tz =
      locale.time_zone === "local" ? undefined : this.hass?.config?.time_zone;
    return nextLine(
      state,
      a,
      new Date(),
      locale.language || this.hass?.language || "en",
      tz,
      locale.time_format,
    );
  }
}

const FEATURES: [string, string, CustomElementConstructor][] = [
  [
    "euroleague-tracker-score-feature",
    "EuroLeague score",
    EuroLeagueScoreFeature,
  ],
  [
    "euroleague-tracker-next-feature",
    "EuroLeague next game",
    EuroLeagueNextGameFeature,
  ],
];

for (const [tag, , cls] of FEATURES) {
  if (!customElements.get(tag)) customElements.define(tag, cls);
}

const w = window as any;
w.customCardFeatures = w.customCardFeatures || [];
for (const [type, name] of FEATURES) {
  if (w.customCardFeatures.some((f: Attrs) => f.type === type)) continue;
  w.customCardFeatures.push({
    type,
    name,
    configurable: false,
    // Called as (stateObj) before Home Assistant 2024.12 and (hass, context) since.
    supported: (first: any, context?: Attrs) =>
      context
        ? isGameSensor(first, context.entity_id)
        : String(first?.attributes?.attribution ?? "").startsWith(
            ATTRIBUTION_PREFIX,
          ) && "game_code" in (first?.attributes ?? {}),
  });
}
