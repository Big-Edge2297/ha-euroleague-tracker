import {
  LitElement,
  html,
  nothing,
  svg,
  type PropertyValues,
  type TemplateResult,
} from "lit";

import {
  kickoffIn,
  ordinalSuffix,
  seasonLabel,
  signed,
  titleCase,
} from "./format";
import { styles } from "./styles";
import { ATTRIBUTION_PREFIX, DOMAIN, isGameSensor } from "./tile-features";
import "./live-clock";
import { clubCode } from "./clubs";
import { clubAccent, clubTones, safeColor, safeImage, themeVars, type ThemeName } from "./theme";

// The integration loads the card as ".../euroleague-tracker-card.js?v=<version>".
const CARD_VERSION = (() => {
  try {
    return new URL(import.meta.url).searchParams.get("v") ?? "dev";
  } catch {
    return "dev";
  }
})();

/** What a card gets when an option isn't set; the editor shows the same. */
const CARD_DEFAULTS = {
  view: "tabs",
  theme: "auto",
  play_by_play_rows: 12,
  show_shot_chart: true,
  show_round_tab: true,
  animations: true,
} as const;

/** The integration's game sensors: one per followed team. */
export function gameSensors(hass: any): any[] {
  return Object.values(hass?.states ?? {}).filter((st: any) => isGameSensor(hass, st?.entity_id));
}

const formats = new Map<string, Intl.DateTimeFormat>();

/** A date formatter, built once per language and options (building one is slow). */
export function dateFormat(lang: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${lang}|${JSON.stringify(options)}`;
  let f = formats.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(lang, options);
    formats.set(key, f);
  }
  return f;
}

/** "EUROLEAGUE" or "EUROCUP": which competition a game sensor's team plays in. */
const leagueOf = (st: any): string =>
  String(st?.attributes?.league ?? st?.attributes?.competition ?? "").toUpperCase();

type View = "tabs" | "game" | "standings" | "stats" | "round" | "compact";
type Tab = "game" | "standings" | "stats" | "round";
type StatsTab = "team" | "form" | "players" | "shots" | "vs";
const POSTSEASON = ["PI", "PO", "FF"];

interface CardConfig {
  type: string;
  entity: string;
  /** Up to two more followed teams: the card shows a chip for each and opens on the main team. */
  second_entity?: string;
  third_entity?: string;
  standings_entity?: string;
  stats_entity?: string;
  view?: View;
  theme?: ThemeName;
  team_color?: string;
  play_by_play_rows?: number;
  standings_rows?: number;
  show_shot_chart?: boolean;
  show_round_tab?: boolean;
  animations?: boolean;
}

type Attrs = Record<string, any>;

const LABELS: Record<string, string> = {
  entity: "Team",
  second_entity: "Second team (optional)",
  third_entity: "Third team (optional)",
  view: "What to show",
  theme: "Theme",
  team_color: "Team colour (e.g. #007A33)",
  play_by_play_rows: "Plays shown (0 hides Plays)",
  standings_rows: "Standings rows",
  standings_entity: "Standings sensor (optional, found automatically)",
  stats_entity: "Stats sensor (optional, found automatically)",
  show_shot_chart: "Show the shot chart after a game",
  show_round_tab: "Show the Round tab",
  animations: "Animate baskets and wins",
};

const STAT_LABELS: Record<string, string> = {
  points: "Points",
  rebounds: "Rebounds",
  assists: "Assists",
  steals: "Steals",
  turnovers: "Turnovers",
  blocks: "Blocks",
  pir: "PIR",
  fg2_pct: "2P%",
  fg3_pct: "3P%",
  ft_pct: "FT%",
  fta: "FT attempted",
  fouls: "Fouls committed",
  fouls_drawn: "Fouls drawn",
};

/**
 * The Stats boxes (Team and Vs tabs): every figure as the API's team tables
 * give it, keyed as the integration's league_table names them.
 */
const STAT_BOXES: [string, [string, string][]][] = [
  [
    "Summary",
    [
      ["points", "Points"],
      ["allowed", "Points allowed"],
      ["assists", "Assists"],
      ["ast_to", "Assists per turnover"],
      ["pir", "PIR"],
    ],
  ],
  [
    "Offence",
    [
      ["fg2m", "2-pointers made"],
      ["fg2a", "2-pointers attempted"],
      ["fg2_pct", "2-point %"],
      ["fg3m", "3-pointers made"],
      ["fg3a", "3-pointers attempted"],
      ["fg3_pct", "3-point %"],
      ["ftm", "Free throws made"],
      ["fta", "Free throws attempted"],
      ["ft_pct", "Free throw %"],
      ["efg_pct", "Effective field goal %"],
      ["ts_pct", "True shooting %"],
    ],
  ],
  [
    "Rebounds",
    [
      ["oreb", "Offensive"],
      ["dreb", "Defensive"],
      ["rebounds", "Total"],
      ["oreb_pct", "Offensive rebound %"],
      ["dreb_pct", "Defensive rebound %"],
      ["reb_pct", "Rebound %"],
    ],
  ],
  [
    "Defence",
    [
      ["steals", "Steals"],
      ["blocks", "Blocks"],
      ["forced_turnovers", "Turnovers forced"],
      ["opp_fg2_pct", "Opponents' 2-point %"],
      ["opp_fg3_pct", "Opponents' 3-point %"],
    ],
  ],
  [
    "Other",
    [
      ["turnovers", "Turnovers"],
      ["tov_ratio", "Turnover ratio"],
      ["ast_ratio", "Assist ratio"],
      ["fouls", "Fouls committed"],
      ["fouls_drawn", "Fouls drawn"],
      ["blocks_against", "Blocks against"],
    ],
  ],
];

/** A player's page: the Team tab's boxes, his own figures (Defence has only steals and blocks). */
const PLAYER_BOXES: [string, [string, string][]][] = [
  [
    "Summary",
    [
      ["points", "Points"],
      ["pir", "PIR"],
      ["minutes", "Minutes"],
      ["assists", "Assists"],
      ["ast_to", "Assists per turnover"],
    ],
  ],
  STAT_BOXES[1],
  STAT_BOXES[2],
  [
    "Defence",
    [
      ["steals", "Steals"],
      ["blocks", "Blocks"],
    ],
  ],
  STAT_BOXES[4],
];

/** League leaders shown in the Players tab, from the leaders table. */
const LEADER_BOXES: [string, string][] = [
  ["points", "Points"],
  ["rebounds", "Rebounds"],
  ["assists", "Assists"],
  ["pir", "PIR"],
];

/** "Cory Joseph · 31 PIR · 27 pts, 1 reb, 3 ast": a box-score line, its own figures. */
export function playerLine(p: Attrs, team = false): string {
  return `${p.name}${team && p.team ? ` (${clubCode(p.team)})` : ""} · ${p.pir} PIR · ${p.points} pts, ${p.rebounds} reb, ${p.assists} ast`;
}

/** A box figure as the API writes it: "60.2%", "90.4", PIR "107". */
export function boxValue(key: string, v: number): string {
  if (key.endsWith("_pct") || key === "tov_ratio" || key === "ast_ratio") {
    return `${Number.isInteger(v) ? v : v.toFixed(1)}%`;
  }
  if (key === "pir" && Number.isInteger(v)) return String(v);
  return v.toFixed(1);
}

/** A club's rank for one figure among every club that has it (1 = best, ties share). */
export function boxRank(table: Attrs, code: string, key: string): number | null {
  const clubs: Record<string, Attrs> = table?.clubs ?? {};
  const mine = clubs[code]?.[key];
  if (typeof mine !== "number") return null;
  const lower = (table.lower_is_better ?? []).includes(key);
  return (
    1 +
    Object.values(clubs).filter(
      (c) => typeof c[key] === "number" && (lower ? c[key] < mine : c[key] > mine),
    ).length
  );
}

/** How many players the roster shows before "Show all". */
const ROSTER_VISIBLE = 8;
type RosterSort = "points" | "rebounds" | "assists" | "pir";
const ROSTER_COLUMNS: [RosterSort, string][] = [
  ["points", "PTS"],
  ["rebounds", "REB"],
  ["assists", "AST"],
  ["pir", "PIR"],
];
/** The roster columns in words, for screen readers. */
const ROSTER_WORDS: Record<RosterSort, string> = {
  points: "points",
  rebounds: "rebounds",
  assists: "assists",
  pir: "PIR",
};

/** How many games the season form chart shows before it scrolls. */
const FORM_VISIBLE = 10;

const ZONES: [string, string][] = [
  ["rim", "At the rim"],
  ["paint", "Paint"],
  ["mid_range", "Mid-range"],
  ["corner_three", "Corner three"],
  ["above_break_three", "Above-break three"],
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export class EuroLeagueTrackerCard extends LitElement {
  static styles = styles;

  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _tab: { state: true },
    _statsTab: { state: true },
    _standingsTab: { state: true },
    _round: { state: true },
    _broken: { state: true },
    _pulse: { state: true },
    _confetti: { state: true },
    _vsCode: { state: true },
    _vsOpen: { state: true },
    _rosterSort: { state: true },
    _rosterAll: { state: true },
    _team: { state: true },
    _boxSide: { state: true },
    _gameView: { state: true },
    _playsQuarter: { state: true },
    _playsAll: { state: true },
    _playsBaskets: { state: true },
    _playsFull: { state: true },
    _player: { state: true },
    _playersView: { state: true },
  };

  hass: any;
  protected _config!: CardConfig;
  private _tab: Tab = "game";
  private _statsTab: StatsTab = "team";
  private _standingsTab: "bracket" | "table" = "bracket";
  /** A basket by your team just now: how many points, for the "+3" tag. */
  private _pulse: number | null = null;
  private _confetti = false;
  private _pulseTimer?: ReturnType<typeof setTimeout>;
  private _confettiTimer?: ReturnType<typeof setTimeout>;
  private _round: number | null = null;
  private _broken: Set<string> = new Set();
  /** The club picked on the Vs tab; null = the next opponent. Kept while the card is open. */
  private _vsCode: string | null = null;
  private _vsOpen = false;
  private _tick?: number;
  /** Sibling sensors found by _findSibling, per team and kind, for one entity registry. */
  private _siblings = new Map<string, { reg: unknown; id: string | undefined }>();
  private _rosterSort: RosterSort = "pir";
  private _rosterAll = false;
  /** The team picked from the chips; null = the main team. */
  private _team: string | null = null;
  /** Whose players the box score shows. */
  private _boxSide: "team" | "opponent" = "team";
  private _gameView: "stats" | "box" | "plays" | "flow" = "stats";
  /** The Plays view: the quarter picked (null = the latest), and whether it shows all of it. */
  private _playsQuarter: number | null = null;
  private _playsAll = false;
  private _playsBaskets = false;
  /** A whole quarter, as the integration last sent it, and what was asked for. */
  private _playsFull?: { of: string; plays?: Attrs[]; failed?: boolean };
  private _playsAsked = "";
  /** The player whose page is open in the Players tab (his code); null = the roster. */
  private _player: string | null = null;
  private _playersView: "roster" | "leaders" = "roster";

  // ------------------------------------------------------------- HA hooks

  setConfig(config: CardConfig): void {
    if (!config || !config.entity) {
      throw new Error(
        "Choose the game sensor created by EuroLeague Tracker (entity).",
      );
    }
    this._config = { ...CARD_DEFAULTS, ...config };
    if (this._config.view && this._config.view !== "tabs")
      this._tab = this._config.view as Tab;
  }

  getCardSize(): number {
    return this._tab === "standings" || this._tab === "stats"
      ? 12
      : this._tab === "round"
        ? 9
        : 8;
  }

  getGridOptions(): Record<string, number | string> {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  /**
   * The editor's fields. With hass, the team pickers list only teams, by name,
   * and the second and third team only the main team's competition.
   */
  static formSchema(hass?: any, config: Partial<CardConfig> = {}) {
    const select = (options: [string, string][]) => ({
      select: {
        mode: "dropdown",
        options: options.map(([value, label]) => ({ value, label })),
      },
    });
    const anySensor = { entity: { domain: "sensor", integration: DOMAIN } };
    const teams = hass ? gameSensors(hass) : [];
    const byId = new Map(teams.map((st) => [st.entity_id, st]));
    const main = byId.get(config.entity ?? "");
    const leagues = new Set(teams.map(leagueOf));
    const label = (st: any) => {
      const a = st.attributes ?? {};
      const name = a.team_name ?? a.friendly_name ?? st.entity_id;
      // Both competitions followed: say which, so the main picker is clear.
      return leagues.size > 1 && a.competition ? `${name} · ${a.competition}` : name;
    };
    const teamPicker = (field: "entity" | "second_entity" | "third_entity") => {
      if (!teams.length) return anySensor;
      let pool = teams;
      if (field !== "entity") {
        const other = field === "second_entity" ? config.third_entity : config.second_entity;
        pool = teams.filter(
          (st) =>
            st.entity_id !== config.entity &&
            st.entity_id !== other &&
            (!main || leagueOf(st) === leagueOf(main)),
        );
      }
      const options = pool
        .map((st) => ({ value: st.entity_id as string, label: label(st) as string }))
        .sort((x, y) => x.label.localeCompare(y.label));
      // Keep a value set in YAML visible (so it can be cleared), even if it doesn't fit.
      const current = (config as any)[field];
      if (current && !options.some((o) => o.value === current)) {
        const st = hass.states[current];
        options.push({
          value: current,
          label: st ? `${label(st)} (another competition)` : current,
        });
      }
      return { select: { mode: "dropdown", options } };
    };
    // Only the main team's own standings or stats sensor (when HA says which is which).
    const ownSensor = (key: "standings" | "stats") => {
      const reg = hass?.entities;
      if (!reg) return anySensor;
      const device = reg[config.entity ?? ""]?.device_id;
      const ids = Object.values(reg)
        .filter(
          (e: any) =>
            e.platform === DOMAIN &&
            e.translation_key === key &&
            (!device || e.device_id === device),
        )
        .map((e: any) => e.entity_id);
      return ids.length
        ? { entity: { domain: "sensor", include_entities: ids } }
        : anySensor;
    };
    return {
      schema: [
        { name: "entity", required: true, selector: teamPicker("entity") },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "second_entity", selector: teamPicker("second_entity") },
            { name: "third_entity", selector: teamPicker("third_entity") },
          ],
        },
        {
          type: "grid",
          name: "",
          schema: [
            {
              name: "view",
              selector: select([
                ["tabs", "Tabs: game, standings, stats, round"],
                ["game", "Game only"],
                ["standings", "Standings only"],
                ["stats", "Stats only"],
                ["round", "Round scoreboard only"],
              ]),
            },
            {
              name: "theme",
              selector: select([
                ["auto", "Follow Home Assistant theme"],
                ["dark", "Dark"],
                ["light", "Light"],
                ["team", "Team colours"],
              ]),
            },
          ],
        },
        { name: "team_color", selector: { text: {} } },
        {
          type: "grid",
          name: "",
          schema: [
            {
              name: "play_by_play_rows",
              selector: { number: { min: 0, max: 15, mode: "box" } },
            },
            {
              name: "standings_rows",
              selector: { number: { min: 4, max: 20, mode: "box" } },
            },
          ],
        },
        {
          type: "grid",
          name: "",
          schema: [
            { name: "show_shot_chart", selector: { boolean: {} } },
            { name: "show_round_tab", selector: { boolean: {} } },
            { name: "animations", selector: { boolean: {} } },
          ],
        },
        { name: "standings_entity", selector: ownSensor("standings") },
        { name: "stats_entity", selector: ownSensor("stats") },
      ],
      computeLabel: (s: { name: string }) => LABELS[s.name] ?? s.name,
    };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("euroleague-tracker-card-editor");
  }

  static getStubConfig(hass: any): Partial<CardConfig> {
    const entity = gameSensors(hass)[0]?.entity_id;
    return {
      entity: entity ?? "",
      view: "tabs",
      theme: "auto",
      show_shot_chart: true,
      show_round_tab: true,
      animations: true,
    };
  }

  protected willUpdate(changed: PropertyValues): void {
    const old = changed.get("hass") as any;
    if (!old || !this.hass || !this._config) return;
    const before = old.states?.[this._entity];
    const now = this.hass.states[this._entity];
    if (!before || !now || before === now || !this._animate()) return;
    const b = before.attributes ?? {};
    const n = now.attributes ?? {};
    if (b.game_code !== n.game_code) return;
    const gained = (n.team_score ?? 0) - (b.team_score ?? 0);
    if (now.state === "IN" && gained > 0 && gained <= 3) {
      this._pulse = gained;
      clearTimeout(this._pulseTimer);
      this._pulseTimer = setTimeout(() => (this._pulse = null), 1200);
    }
    if (
      before.state === "IN" &&
      now.state === "POST" &&
      n.team_winner === true
    ) {
      this._confetti = true;
      clearTimeout(this._confettiTimer);
      this._confettiTimer = setTimeout(() => (this._confetti = false), 2400);
    }
  }

  /** Animations are on unless the card turns them off or the system asks for reduced motion. */
  private _animate(): boolean {
    if (this._config.animations === false) return false;
    return !(
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /** The form chart opens on the latest games; the fade on the left shows only while there's more there. */
  private _onFormScroll = (e: Event) => {
    const el = e.currentTarget as HTMLElement;
    el.classList.toggle("more", el.scrollLeft > 2);
  };

  protected updated(changed: PropertyValues): void {
    super.updated?.(changed);
    this._scheduleTick();
    void this._loadPlays();
    if (
      changed.has("_statsTab") ||
      changed.has("_tab") ||
      changed.has("_config")
    ) {
      const box = this.renderRoot?.querySelector?.(
        ".fscroll",
      ) as HTMLElement | null;
      if (box) box.scrollLeft = box.scrollWidth;
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._tick);
    clearTimeout(this._pulseTimer);
    clearTimeout(this._confettiTimer);
  }

  protected shouldUpdate(changed: PropertyValues): boolean {
    if (!changed.has("hass") || changed.size > 1) return true;
    const old = changed.get("hass");
    if (!old) return true;
    return [...this._teams(), this._standingsId(), this._statsId()].some(
      (id) => id && old.states[id] !== this.hass.states[id],
    );
  }

  // ------------------------------------------------------------- helpers

  private _state(id?: string) {
    return id ? this.hass?.states?.[id] : undefined;
  }

  /** The teams on this card: the main one and up to two more, in the order set up. */
  protected _teams(): string[] {
    const ids = [
      this._config.entity,
      this._config.second_entity,
      this._config.third_entity,
    ];
    const out: string[] = [];
    for (const id of ids) {
      if (
        id &&
        !out.includes(id) &&
        (id === this._config.entity || this._state(id))
      )
        out.push(id);
    }
    return out;
  }

  /** The team on screen: the one picked, else the main one. */
  protected get _entity(): string {
    const teams = this._teams();
    // Otherwise always the main team: the chips show which other team is live or plays next.
    return this._team && teams.includes(this._team) ? this._team : this._config.entity;
  }

  /**
   * The team's Standings or Stats sensor: by its default id, else by the entity
   * registry (same device, same kind), else by its attributes. Looked up once
   * per team and registry, not on every state change in Home Assistant.
   */
  private _findSibling(suffix: string, key: string, marker: string): string | undefined {
    const entity = this._entity;
    const guess = `${entity.replace(/_game$/, "")}${suffix}`;
    if (this._state(guess)) return guess;
    const reg = this.hass?.entities;
    const memo = `${entity}|${key}`;
    const hit = this._siblings.get(memo);
    if (hit && hit.reg === reg && (hit.id === undefined || this._state(hit.id))) return hit.id;
    let id: string | undefined;
    const device = reg?.[entity]?.device_id;
    if (device) {
      id = Object.values(reg as Record<string, any>).find(
        (e: any) => e.device_id === device && e.platform === DOMAIN && e.translation_key === key,
      )?.entity_id;
    }
    if (!id && !reg) {
      const team = this._state(entity)?.attributes?.team_abbr;
      id = Object.keys(this.hass?.states ?? {}).find((sid) => {
        const a = this.hass.states[sid].attributes ?? {};
        return sid.startsWith("sensor.") && marker in a && a.team_abbr === team && a.competition !== undefined;
      });
    }
    this._siblings.set(memo, { reg, id });
    return id;
  }

  private _standingsId() {
    // The sensors picked in the editor belong to the main team.
    const own =
      this._entity === this._config.entity
        ? this._config.standings_entity
        : undefined;
    return own || this._findSibling("_standings_position", "standings", "table");
  }

  private _statsId() {
    const own =
      this._entity === this._config.entity
        ? this._config.stats_entity
        : undefined;
    return own || this._findSibling("_season_stats", "stats", "per_game");
  }

  /** The colour set on the card if it's a valid one, else the club's own. */
  private _teamColor(a: Attrs): string {
    return (
      safeColor(this._config.team_color) ??
      safeColor(a.team_color) ??
      safeColor(a.team_colors?.[0]) ??
      "#C62828"
    );
  }

  private _locale() {
    const lang = this.hass?.locale?.language || this.hass?.language || "en";
    const tz =
      this.hass?.locale?.time_zone === "local"
        ? undefined
        : this.hass?.config?.time_zone;
    const tf = this.hass?.locale?.time_format;
    return {
      lang,
      tz,
      hour12: tf === "12" ? true : tf === "24" ? false : undefined,
    };
  }

  /** Worked out here, so it moves on between the integration's refreshes. */
  private _kickoffIn(a: Attrs): string {
    if (!a.date) return a.kickoff_in ?? "";
    return kickoffIn(a.date, new Date(), this._locale().tz) || (a.kickoff_in ?? "");
  }

  /**
   * Within the last hour before any of the card's games the minutes count
   * down, so look again in a minute. One timer for the whole card, set after
   * rendering (not while), so the teams of a multi-team card can't cancel
   * each other's.
   */
  private _scheduleTick(): void {
    clearTimeout(this._tick);
    if (!this.isConnected || !this.hass) return;
    const now = Date.now();
    const soon = this._teams().some((id) => {
      const st = this._state(id);
      const left = st?.state === "PRE" && st.attributes?.date ? Date.parse(st.attributes.date) - now : NaN;
      return left > 0 && left < 3_600_000;
    });
    if (soon) this._tick = window.setTimeout(() => this.requestUpdate(), 60_000);
  }

  /** The live clock, counting down on its own between updates (see live-clock.ts). */
  private _clockEl(a: Attrs, prefix = "", fallback = "") {
    return html`<elt-live-clock
      .clock=${a.clock ?? null}
      .running=${!!a.clock_running && !a.timeout && !a.period_break}
      .readAt=${a.clock_at ?? null}
      .game=${`${a.team_abbr ?? ""}|${a.game_code ?? ""}`}
      .exact=${!!a.timeout}
      .prefix=${prefix}
      .fallback=${fallback}
    ></elt-live-clock>`;
  }

  /** "End of Q1", "Halftime", "End of Q3", "Before overtime", or nothing. */
  private _breakLabel(a: Attrs): string | undefined {
    const gap = a.period_break?.after;
    if (!gap) return undefined;
    return gap === 2 ? "Halftime" : gap >= 4 ? "Before overtime" : `End of Q${gap}`;
  }

  /**
   * A break, "Timeout · OLY", "TV timeout", "Challenge · OLY", or nothing.
   */
  private _timeoutLabel(a: Attrs): string | undefined {
    const gap = this._breakLabel(a);
    if (gap) return gap;
    const t = a.timeout;
    if (!t) return undefined;
    if (t.tv) return "TV timeout";
    const what = t.challenge ? "Challenge" : "Timeout";
    const code = t.side === "team" ? a.team_abbr : t.side === "opponent" ? a.opponent_abbr : undefined;
    return code ? `${what} · ${clubCode(code)}` : what;
  }

  private _timeoutPill(a: Attrs) {
    const label = this._timeoutLabel(a);
    return label ? html`<span class="pill timeout" role="status">${label}</span>` : nothing;
  }

  private _fmtDay(iso: string): string {
    const { lang, tz } = this._locale();
    return dateFormat(lang, { weekday: "short", day: "numeric", month: "short", timeZone: tz }).format(new Date(iso));
  }

  private _fmtTime(iso: string): string {
    const { lang, tz, hour12 } = this._locale();
    return dateFormat(lang, { hour: "numeric", minute: "2-digit", timeZone: tz, hour12 }).format(new Date(iso));
  }

  private _crest(
    url: string | null | undefined,
    code: string,
    cls = "crest",
  ): TemplateResult {
    if (!url || !safeImage(url) || this._broken.has(url)) {
      return html`<div class="crest-fallback" role="img" aria-label=${clubCode(code)}>
        ${clubCode(code)}
      </div>`;
    }
    // A light disc behind the crest keeps dark crests (ASVEL, Partizan…) visible on dark backgrounds.
    return html`<span class="plate ${cls ? "" : "small"}"
      ><img
        class=${cls}
        src=${url}
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${() => {
          this._broken = new Set([...this._broken, url]);
        }}
    /></span>`;
  }

  /** What a compact row shows, in words, for screen readers. */
  private _compactSummary(state: string, a: Attrs): string {
    const us = a.team_name ?? clubCode(a.team_abbr) ?? "Game";
    const them = a.opponent_name ?? clubCode(a.opponent_abbr);
    if (state === "IN" || state === "POST") {
      const when = state === "IN" ? this._timeoutLabel(a) ?? a.clock ?? "live" : a.clock ?? "Final";
      return `${us} ${a.team_score ?? 0}, ${them} ${a.opponent_score ?? 0}, ${when}`;
    }
    if (state === "PRE" && them) {
      return `${us} ${a.team_homeaway === "away" ? "at" : "vs"} ${them}, ${this._kickoffIn(a)}`;
    }
    return us;
  }

  private _form(form: string[] | undefined, small = false, role = "img") {
    if (!form?.length) return nothing;
    return html`<span
      class="form"
      role=${role}
      aria-label=${`Last ${form.length}, oldest first: ${form.join(" ")}`}
    >
      ${form.map((r) => html`<span class="chip ${r} ${small ? "small" : ""}">${r}</span>`)}
    </span>`;
  }

  // -------------------------------------------------------------- render

  protected render() {
    if (!this._config || !this.hass) return nothing;
    const game = this._state(this._entity);
    if (!game) {
      return html`<ha-card
        ><div class="warning">Entity not found: ${this._entity}</div></ha-card
      >`;
    }
    const a: Attrs = game.attributes ?? {};
    const theme = (this._config.theme ?? "auto") as ThemeName;
    const vars = themeVars(
      theme,
      this._teamColor(a),
      this.hass?.themes?.darkMode,
    );
    const style = Object.entries(vars)
      .map(([k, v]) => `${k}:${v}`)
      .join(";");
    const tab: Tab =
      this._config.view === "tabs"
        ? this._tab
        : ((this._config.view as Tab) ?? "game");
    const teams = this._teams();
    if (this._config.view === "compact" && teams.length > 1) {
      return html`<ha-card style=${style} class="compact-card multi"
        >${this._compactOrder(teams).map((id) => {
          const st = this._state(id);
          if (!st) return nothing;
          const open = () => this._moreInfoFor(id);
          return html`<div
            class="compact-row"
            tabindex="0"
            role="button"
            aria-label=${`${this._compactSummary(st.state, st.attributes ?? {})}. More details`}
            @click=${open}
            @keydown=${(e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && open()}
          >
            ${this._renderCompact(st.state, st.attributes ?? {})}
          </div>`;
        })}</ha-card
      >`;
    }
    if (this._config.view === "compact") {
      return html`<ha-card
        style=${style}
        class="compact-card"
        @click=${this._moreInfo}
        tabindex="0"
        role="button"
        aria-label=${`${this._compactSummary(game.state, a)}. More details`}
        @keydown=${(e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && this._moreInfo()}
        >${this._renderCompact(game.state, a)}</ha-card
      >`;
    }

    return html`<ha-card style=${style} class=${this._pulse ? "pulse" : ""}>
      ${this._confetti ? this._renderConfetti() : nothing}
      ${
        theme === "team" && safeImage(a.team_logo) && !this._broken.has(a.team_logo)
          ? html`<img
              class="watermark"
              src=${a.team_logo}
              alt=""
              referrerpolicy="no-referrer"
              @error=${() => (this._broken = new Set([...this._broken, a.team_logo]))}
            />`
          : nothing
      }
      <div class="content">
        ${teams.length > 1 ? this._renderTeamChips(teams) : nothing}
        ${this._config.view === "tabs" ? this._renderTabs() : nothing}
        ${
          tab === "standings"
            ? this._renderStandings(a)
            : tab === "stats"
              ? this._renderStats(a)
              : tab === "round"
                ? this._renderRound(a)
                : this._renderGame(game.state, a)
        }
      </div>
    </ha-card>`;
  }

  /** One chip per team: crest, code and the live score or the next tip-off. */
  private _renderTeamChips(teams: string[]) {
    const current = this._entity;
    const status = (st: any): [string, boolean] => {
      const a: Attrs = st?.attributes ?? {};
      if (st?.state === "IN") {
        const q = Number(a.quarter) || 0;
        return [
          `${a.team_score ?? 0}-${a.opponent_score ?? 0}${q ? ` · ${q >= 5 ? "OT" : `Q${q}`}` : ""}`,
          true,
        ];
      }
      if (st?.state === "PRE" && a.date) {
        const { lang, tz } = this._locale();
        const day = dateFormat(lang, {
          weekday: "short",
          timeZone: tz,
        }).format(new Date(a.date));
        return [`${day} ${this._fmtTime(a.date)}`, false];
      }
      if (st?.state === "POST" && a.team_score != null) {
        return [
          `${a.team_winner ? "W" : "L"} ${a.team_score}-${a.opponent_score}`,
          false,
        ];
      }
      return ["No game", false];
    };
    return html`<div
      class="teams n${teams.length}"
      role="tablist"
      aria-label="Teams"
    >
      ${teams.map((id) => {
        const st = this._state(id);
        const a: Attrs = st?.attributes ?? {};
        const [text, live] = status(st);
        const on = id === current;
        return html`<button
          role="tab"
          class="team-chip ${on ? "on" : ""}"
          aria-selected=${on ? "true" : "false"}
          @click=${() => {
            if (id === this._entity) return;
            this._team = id;
            this._player = null;
            // Another team: its own rounds and opponents.
            this._round = null;
            this._vsCode = null;
          }}
        >
          ${this._crest(a.team_logo, a.team_abbr ?? "?", "")}
          <span class="tc-text">
            <span class="tc-code">${clubCode(a.team_abbr) || "?"}</span>
            <span class="tc-status ${live ? "live" : ""}"
              >${live ? html`<span class="dot"></span>` : nothing}${text}</span
            >
          </span>
        </button>`;
      })}
    </div>`;
  }

  /** The compact card's rows: live games first, then by tip-off. */
  private _compactOrder(teams: string[]): string[] {
    const rank = (id: string) => {
      const st = this._state(id);
      const t = st?.attributes?.date
        ? Date.parse(st.attributes.date)
        : Infinity;
      return [st?.state === "IN" ? 0 : st?.state === "PRE" ? 1 : 2, t] as const;
    };
    return [...teams].sort((x, y) => {
      const [a1, a2] = rank(x);
      const [b1, b2] = rank(y);
      return a1 - b1 || a2 - b2;
    });
  }

  private _renderTabs() {
    const tabs: [Tab, string][] = [
      ["game", "Game"],
      ["standings", "Standings"],
      ["stats", "Stats"],
    ];
    if (this._config.show_round_tab !== false) tabs.push(["round", "Round"]);
    return html`<div class="tabs" role="tablist" aria-label="Card sections">
      ${tabs.map(
        ([key, label]) =>
          html`<button
            role="tab"
            aria-selected=${this._tab === key ? "true" : "false"}
            @click=${() => (this._tab = key)}
          >
            ${label}
          </button>`,
      )}
    </div>`;
  }

  // ---------------------------------------------------------------- game

  private _renderGame(state: string, a: Attrs) {
    if (state === "unavailable" || state === "unknown") {
      return html`<div class="empty-state">
        EuroLeague data is unavailable right now. It comes back on its own.
      </div>`;
    }
    if (state === "NOT_FOUND" || !a.team_abbr) {
      return html`<div class="empty-state">
        ${a.api_message ?? "No game found for this team."}
      </div>`;
    }
    const competition = a.competition ?? "EuroLeague";
    const round = a.round_name ?? (a.round ? `Round ${a.round}` : "");
    let pill: TemplateResult;
    if (state === "IN") {
      // One pill: during a break it names the break instead of showing 00:00.
      const gap = this._breakLabel(a);
      pill = html`<span class="pill live"
        ><span class="dot"></span>${gap ?? this._clockEl(a, "LIVE · ", "LIVE")}</span
      >`;
    } else if (state === "POST") {
      const won = a.team_winner === true;
      pill = html`<span class="pill ${won ? "win" : "loss"}"
        >${a.clock ?? "Final"} · ${won ? "W" : "L"}</span
      >`;
    } else {
      pill = html`<span class="pill countdown">${this._kickoffIn(a)}</span>`;
    }

    return html`
      <div class="head">
        <span class="eyebrow"
          >${POSTSEASON.includes(a.phase_code) && round ? round : `${competition}${round ? ` · ${round}` : ""}`}</span
        >
        ${pill}
      </div>
      ${this._renderMatchup(state, a)}
      ${state === "IN" && !this._breakLabel(a) && this._timeoutLabel(a)
        ? html`<div class="pause-line">${this._timeoutPill(a)}</div>`
        : nothing}
      ${this._renderSeries(state, a)}
      ${
        state === "PRE"
          ? a.phase_code === "FF"
            ? this._renderRoad(a)
            : this._renderPreCompare(a)
          : this._renderQuarters(state, a)
      }
      ${state === "PRE" ? this._renderH2H(a) : this._renderGameViews(state, a)}
      ${state === "POST" ? this._renderOfficials(a) : nothing}
      ${this._renderFoot(state, a)}
    `;
  }

  /**
   * During and after a game: a switch under the score between the team
   * comparison (Stats), the box score, the play-by-play and the score flow.
   * Views without data are left out.
   */
  private _renderGameViews(state: string, a: Attrs) {
    const hasStats = !!(a.game_stats?.team && a.game_stats?.opponent);
    const hasBox = !!(a.box_score?.team?.length || a.box_score?.opponent?.length || a.top_players?.team?.length);
    const hasPlays = (this._config.play_by_play_rows ?? 12) > 0 && !!a.plays?.length;
    const views = (
      [
        ["stats", "Team stats", hasStats],
        ["box", "Box score", hasBox],
        ["plays", "Plays", hasPlays],
        ["flow", "Flow", true],
      ] as const
    ).filter(([, , on]) => on);
    const view = views.some(([k]) => k === this._gameView) ? this._gameView : views[0][0];
    const body =
      view === "stats"
        ? this._renderMatchStats(state, a)
        : view === "box"
          ? this._renderPlayers(state, a)
          : view === "plays"
            ? this._renderPlays(state, a)
            : html`${this._renderFlow(state, a)}
              ${state === "IN" ? this._renderSituation(a) : nothing}
              ${state === "POST" && this._config.show_shot_chart !== false ? this._renderShots(a) : nothing}`;
    return html`${views.length > 1
        ? html`<div class="seg game-views" role="tablist" aria-label="Game">
            ${views.map(
              ([k, label]) =>
                html`<button
                  role="tab"
                  aria-selected=${view === k ? "true" : "false"}
                  @click=${() => (this._gameView = k)}
                >
                  ${label}
                </button>`,
            )}
          </div>`
        : nothing}
      ${body}`;
  }

  /** The two teams side by side: shooting with rings, then split bars. Straight from the API. */
  private _renderMatchStats(state: string, a: Attrs) {
    const mine: Attrs | undefined = a.game_stats?.team;
    const theirs: Attrs | undefined = a.game_stats?.opponent;
    if (!mine || !theirs) return nothing;
    // Same order as the score above: the home team on the left.
    const away = a.team_homeaway === "away";
    const [t, o] = away ? [theirs, mine] : [mine, theirs];
    const [lColor, rColor] = away
      ? ["var(--elt-other)", "var(--elt-accent)"]
      : ["var(--elt-accent)", "var(--elt-other)"];
    const [lClass, rClass] = away ? ["them", "us"] : ["us", "them"];
    const frac = (v: unknown): [number, number] | undefined => {
      const m = /^(\d+)\/(\d+)$/.exec(String(v ?? ""));
      return m ? [Number(m[1]), Number(m[2])] : undefined;
    };
    // Halves round up, as people expect (5/8 is 63%); nothing attempted has no percentage.
    const pct = ([m, att]: [number, number]) => (att ? Math.floor((100 * m) / att + 0.5) : undefined);
    const ring = (p: number | undefined, color: string, lead: boolean) => {
      const c = 2 * Math.PI * 17;
      return svg`<svg class="ms-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="17" class="track"></circle>
        ${p
          ? svg`<circle cx="22" cy="22" r="17" class="arc" style=${`stroke:${lead ? color : "var(--elt-muted)"}`}
              stroke-dasharray=${`${((c * p) / 100).toFixed(1)} ${c.toFixed(1)}`} transform="rotate(-90 22 22)"></circle>`
          : nothing}
        <text x="22" y="26" text-anchor="middle" class=${lead ? "lead" : ""}>${p === undefined ? "–" : `${p}%`}</text>
      </svg>`;
    };
    const shots = (
      [
        ["Field goals", "fg"],
        ["2-pointers", "fg2"],
        ["3-pointers", "fg3"],
        ["Free throws", "ft"],
      ] as const
    )
      .map(([label, key]) => [label, frac(t[key]), frac(o[key])] as const)
      .filter(([, l, r]) => l && r);
    const shootRows = shots.map(([label, l, r]) => {
      const lp = pct(l!);
      const rp = pct(r!);
      const lLead = lp !== undefined && lp >= (rp ?? -1);
      const rLead = rp !== undefined && rp >= (lp ?? -1);
      const say = (f: [number, number], p: number | undefined) => `${f[0]}/${f[1]}${p === undefined ? "" : `, ${p}%`}`;
      return html`<div class="ms-shot" role="group" aria-label=${`${label}: ${say(l!, lp)}; ${say(r!, rp)}`}>
        <span class=${lLead ? "v lead" : "v"}>${l![0]}/${l![1]}</span>${ring(lp, lColor, lLead)}
        <span class="k">${label}</span>
        ${ring(rp, rColor, rLead)}<span class=${rLead ? "v r lead" : "v r"}>${r![0]}/${r![1]}</span>
      </div>`;
    });
    // [label, key, fewer is better]
    const groups: [string, [string, string, boolean][]][] = [
      [
        "Rebounds",
        [
          ["Total", "rebounds", false],
          ["Defensive", "def_rebounds", false],
          ["Offensive", "off_rebounds", false],
        ],
      ],
      [
        "Ball",
        [
          ["Assists", "assists", false],
          ["Steals", "steals", false],
          ["Blocks", "blocks", false],
          ["Turnovers", "turnovers", true],
        ],
      ],
      [
        "Game",
        [
          ["Fouls", "fouls", true],
          ["Timeouts used", "timeouts", true],
          ["Bench points", "bench_points", false],
          ["Biggest run", "max_run", false],
          ["Biggest lead", "max_lead", false],
        ],
      ],
    ];
    const barRow = ([label, key, fewer]: [string, string, boolean]) => {
      const l = t[key];
      const r = o[key];
      if (typeof l !== "number" || typeof r !== "number") return nothing;
      const total = l + r;
      const share = total ? (100 * l) / total : 50;
      const lLead = fewer ? l < r : l > r;
      const rLead = fewer ? r < l : r > l;
      return html`<div class="ms-row" role="group" aria-label=${`${label}: ${l} – ${r}`}>
        <div class="ms-vals">
          <span class=${lLead ? "lead" : ""}>${l}</span><span class="k">${label}</span
          ><span class=${rLead ? "r lead" : "r"}>${r}</span>
        </div>
        <div class=${total ? "ms-bar" : "ms-bar empty"}>
          <span class=${`${lClass}${lLead || l === r ? "" : " dim"}`} style=${`flex-grow:${share.toFixed(1)}`}></span
          ><span class=${`${rClass}${rLead || l === r ? "" : " dim"}`} style=${`flex-grow:${(100 - share).toFixed(1)}`}></span>
        </div>
      </div>`;
    };
    const codes = away
      ? `${clubCode(a.opponent_abbr)} · ${clubCode(a.team_abbr)}`
      : `${clubCode(a.team_abbr)} · ${clubCode(a.opponent_abbr)}`;
    return html`<div class="ms">
      ${shootRows.length
        ? html`<div class="sbox">
            <div class="ms-h"><span class="t">Shooting</span><span class="dim">${codes}</span></div>
            ${shootRows}
          </div>`
        : nothing}
      ${groups.map(([title, rows]) => {
        const shown = rows.filter(([, k]) => typeof t[k] === "number" && typeof o[k] === "number");
        return shown.length
          ? html`<div class="sbox">
              <div class="ms-h"><span class="t">${title}</span></div>
              ${shown.map(barRow)}
            </div>`
          : nothing;
      })}
      ${state === "IN" ? html`<div class="foot">Updates with the live score.</div>` : nothing}
    </div>`;
  }

  private _side(a: Attrs, who: "team" | "opponent") {
    return {
      code: a[`${who}_abbr`],
      name: a[`${who}_name`],
      logo: a[`${who}_logo`],
      record: a[`${who}_record`],
      position: a[`${who}_position`],
      homeaway: a[`${who}_homeaway`],
      score: a[`${who}_score`],
      seed: a[`${who}_seed`],
    };
  }

  private _renderMatchup(state: string, a: Attrs) {
    // Home team on the left, like the scoreboard.
    const us = this._side(a, "team");
    const them = this._side(a, "opponent");
    const [left, right] = us.homeaway === "away" ? [them, us] : [us, them];
    const sub = (s: ReturnType<typeof this._side>) => {
      if (s.seed && POSTSEASON.includes(a.phase_code)) {
        // No home or away at the Final Four; seeds matter more than records.
        const seed = `${s.seed}${ordinalSuffix(s.seed)} seed`;
        return a.neutral_site
          ? seed
          : [seed, s.homeaway === "home" ? "Home" : "Away"].join(" · ");
      }
      if (state === "PRE") {
        const pos = s.position
          ? `${s.position}${ordinalSuffix(s.position)}`
          : null;
        return [pos, s.record].filter(Boolean).join(" · ");
      }
      return [s.record, s.homeaway === "home" ? "Home" : "Away"]
        .filter(Boolean)
        .join(" · ");
    };
    const teamBlock = (s: ReturnType<typeof this._side>) =>
      html`<div class="team">
        ${this._crest(s.logo, s.code)}
        <div class="team-name" title=${s.name}>${s.name}</div>
        <div class="team-sub">${sub(s)}</div>
      </div>`;

    let middle: TemplateResult;
    if (state === "PRE" && a.date) {
      middle = html`<div class="when">
        <span class="day">${this._fmtDay(a.date)}</span>
        <span class="time">${this._fmtTime(a.date)}</span>
      </div>`;
    } else {
      const l = left.score ?? 0;
      const r = right.score ?? 0;
      const ours = left === us ? "left" : "right";
      const pop = (side: string) => (this._pulse && side === ours ? "pop" : "");
      middle = html`<div
        class="score"
        aria-label=${`${left.name} ${l}, ${right.name} ${r}`}
      >
        <span class="${l < r ? "trailing" : ""} ${pop("left")}">${l}</span
        ><span class="sep">–</span
        ><span class="${r < l ? "trailing" : ""} ${pop("right")}">${r}</span>
        ${this._pulse ? html`<span class="plus ${ours}" aria-hidden="true">+${this._pulse}</span>` : nothing}
      </div>`;
    }
    return html`<div class="matchup">
      ${teamBlock(left)}${middle}${teamBlock(right)}
    </div>`;
  }

  private _renderQuarters(state: string, a: Attrs) {
    const qs = a.quarter_scores;
    if (!qs?.team?.length && !qs?.opponent?.length) return nothing;
    const n = Math.max(4, qs.team?.length ?? 0, qs.opponent?.length ?? 0);
    const labels = Array.from({ length: n }, (_, i) =>
      i < 4 ? `Q${i + 1}` : n > 5 ? `OT${i - 3}` : "OT",
    );
    const current = state === "IN" ? (a.quarter ?? 0) - 1 : -1;
    const us = this._side(a, "team");
    const them = this._side(a, "opponent");
    const rows =
      us.homeaway === "away"
        ? [
            [them, qs.opponent],
            [us, qs.team],
          ]
        : [
            [us, qs.team],
            [them, qs.opponent],
          ];
    const cols = `grid-template-columns: 1.3fr repeat(${n}, minmax(0, 1fr))`;
    return html`<div class="panel quarters" style=${cols}>
      <span></span>
      ${labels.map((l, i) => html`<span class="label ${i === current ? "current" : ""}">${l}</span>`)}
      ${rows.map(
        ([side, vals]: any) =>
          html`<span class="name">${clubCode(side.code)}</span> ${labels.map((_, i) =>
              vals?.[i] === undefined || vals?.[i] === null
                ? html`<span class="empty">–</span>`
                : html`<span class=${i === current ? "current" : ""}
                    >${vals[i]}</span
                  >`,
            )}`,
      )}
    </div>`;
  }

  private _renderPreCompare(a: Attrs) {
    const table: Attrs[] =
      this._state(this._standingsId())?.attributes?.table ?? [];
    const row = (code: string) => table.find((r) => r.code === code) ?? {};
    const us = this._side(a, "team");
    const them = this._side(a, "opponent");
    const [left, right] = us.homeaway === "away" ? [them, us] : [us, them];
    const L = row(left.code);
    const R = row(right.code);
    const leftForm = L.last5 ?? (left === us ? a.team_form : a.opponent_form);
    const rightForm = R.last5 ?? (right === us ? a.team_form : a.opponent_form);
    if (!leftForm && !table.length) return nothing;
    // The side that's ahead on each row is bold; a tie highlights neither.
    const cls = (l: number | null, r: number | null): [string, string] =>
      l == null || r == null || l === r
        ? ["", ""]
        : l > r
          ? ["lead", "trail"]
          : ["trail", "lead"];
    const pct = (rec?: string) => {
      const m = /^(\d+)-(\d+)$/.exec(rec ?? "");
      if (!m) return null;
      const games = Number(m[1]) + Number(m[2]);
      return games ? Number(m[1]) / games : null;
    };
    const wins = (f: any) =>
      (Array.isArray(f) ? f : String(f ?? "").split("")).filter(
        (x: string) => x === "W",
      ).length;
    const form = cls(
      leftForm ? wins(leftForm) : null,
      rightForm ? wins(rightForm) : null,
    );
    const ha = cls(pct(L.home_record), pct(R.away_record));
    const ten = cls(pct(L.last10), pct(R.last10));
    const diff = cls(L.point_diff ?? null, R.point_diff ?? null);
    return html`<div class="panel compare">
      <span class=${form[0]}>${this._form(leftForm)}</span
      ><span class="mid">Last 5</span
      ><span class="r ${form[1]}">${this._form(rightForm)}</span>
      ${
        table.length
          ? html`<span class=${ha[0]}>${L.home_record ?? "–"}</span
              ><span class="mid">Home / Away</span
              ><span class="r ${ha[1]}">${R.away_record ?? "–"}</span>
              <span class=${ten[0]}>${L.last10 ?? "–"}</span
              ><span class="mid">Last 10</span
              ><span class="r ${ten[1]}">${R.last10 ?? "–"}</span>
              <span class=${diff[0]}>${signed(L.point_diff)}</span
              ><span class="mid">Point diff</span
              ><span class="r ${diff[1]}">${signed(R.point_diff)}</span>`
          : nothing
      }
    </div>`;
  }

  /** The two clubs' colours, and which side of the card is home. */
  private _tones(a: Attrs, side: "team" | "opponent") {
    const theme = (this._config.theme ?? "auto") as ThemeName;
    const color = side === "team" ? this._teamColor(a) : a.opponent_colors?.[0];
    return clubTones(theme, color, side === "team", this.hass?.themes?.darkMode);
  }

  private _toneStyle(a: Attrs, side: "team" | "opponent"): string {
    const t = this._tones(a, side);
    return `--c:${t.text};--c-fill:${t.fill};--c-on:${t.on}`;
  }

  /** A play in words: what happened, who else was in it, and the player's points so far. */
  private _playWords(p: Attrs): string {
    const assist = p.with ? ` · assist ${p.with}` : "";
    const pts = p.total ? ` · ${p.total} pts` : "";
    const on = p.with ? ` on ${p.with}` : "";
    switch (p.kind) {
      case "fg2":
        return `2-pointer${pts}${assist}`;
      case "fg3":
        return `3-pointer${pts}${assist}`;
      case "miss2":
      case "miss3":
        return `missed ${p.kind === "miss2" ? 2 : 3}-pointer${p.with ? ` · blocked by ${p.with}` : ""}`;
      case "ft":
        return p.of === 1
          ? `${p.made ? "" : "missed "}free throw${p.made ? pts : ""}`
          : `${p.made} of ${p.of} free throws${p.made ? pts : ""}`;
      case "oreb":
        return "offensive rebound";
      case "dreb":
        return "defensive rebound";
      case "turnover":
        return `turnover${p.with ? ` · stolen by ${p.with}` : ""}`;
      case "steal":
        return "steal";
      case "block":
        return "block";
      case "foul":
        return `foul${on}`;
      case "offensive_foul":
        return `offensive foul${on}`;
      case "unsportsmanlike":
        return `unsportsmanlike foul${on}`;
      case "disruptive":
        return `disruptive foul${on}`;
      case "disqualifying":
        return `disqualifying foul${on}`;
      case "technical":
        return "technical foul";
      case "coach_technical":
        return "coach's technical foul";
      case "bench_technical":
        return "bench technical foul";
      case "challenge":
        return "coach's challenge";
      case "timeout":
        return "timeout";
      case "tv_timeout":
        return "TV timeout";
      default:
        return "";
    }
  }

  /** What the Plays view needs from the integration beyond the sensor's latest plays, if anything. */
  private _playsWanted(state: string, a: Attrs): { of: string; key: string; quarter: number } | undefined {
    const latest = a.plays?.[0]?.q as number | undefined;
    if (!latest) return undefined;
    const quarter = Math.min(this._playsQuarter ?? latest, latest);
    if (quarter === latest && !this._playsAll && !this._playsBaskets) return undefined;
    const of = `${this._entity}|${a.game_code ?? ""}|${quarter}`;
    // The quarter being played is asked for again whenever a play comes in.
    const now = quarter === latest ? JSON.stringify(a.plays[0]) : "";
    return { of, key: `${of}|${state}|${now}`, quarter };
  }

  /** Ask for a whole quarter once per change; the plays on show stay until the answer. */
  private async _loadPlays(): Promise<void> {
    const st = this._state(this._entity);
    const onPlays =
      this._gameView === "plays" && ["game", "tabs"].includes(this._config?.view ?? "tabs") && !!st?.attributes;
    const want = onPlays ? this._playsWanted(st.state, st.attributes) : undefined;
    if (!want) {
      this._playsAsked = "";
      return;
    }
    if (want.key === this._playsAsked) return;
    this._playsAsked = want.key;
    let plays: Attrs[] | undefined;
    try {
      const answer = await this.hass.callWS({
        type: `${DOMAIN}/plays`,
        entity_id: this._entity,
        quarter: want.quarter,
      });
      plays = answer?.plays;
    } catch {
      plays = undefined;
    }
    if (this._playsAsked !== want.key) return; // something else was asked for meanwhile
    const before = this._playsFull?.of === want.of ? this._playsFull.plays : undefined;
    this._playsFull = { of: want.of, plays: plays ?? before, failed: !plays && !before };
  }

  /**
   * The plays in two columns, home on the left like the score above, the clock
   * between them. A quarter can be picked, and only its baskets shown.
   */
  private _renderPlays(state: string, a: Attrs) {
    const rows = this._config.play_by_play_rows ?? 12;
    const latest: number = a.plays?.[0]?.q;
    if (!rows || !latest) return nothing;
    const quarter = Math.min(this._playsQuarter ?? latest, latest);
    const want = this._playsWanted(state, a);
    const full = want && this._playsFull?.of === want.of ? this._playsFull : undefined;
    const known: Attrs[] | undefined = full?.plays ?? (quarter === latest ? a.plays : undefined);
    const filtered = (known ?? []).filter((p) => !this._playsBaskets || p.score);
    const whole = this._playsAll || this._playsBaskets;
    const plays = whole ? filtered : filtered.slice(0, rows);
    const more = !whole && (filtered.length > rows || (!full && a.plays.length > rows));
    const homeSide = a.team_homeaway === "away" ? "opponent" : "team";
    const awaySide = homeSide === "team" ? "opponent" : "team";
    const label = (q: number) => (q <= 4 ? `Q${q}` : q === 5 ? "OT" : `${q - 4}OT`);
    const short = (n: string) => {
      const [first, ...rest] = n.split(" ");
      return rest.length ? `${first[0]}. ${rest.join(" ")}` : n;
    };
    const run = a.run;
    const runText =
      quarter === latest && run?.points
        ? `${clubCode(run.side === "team" ? a.team_abbr : a.opponent_abbr)} on a ${run.points}-0 run`
        : "";
    const row = (p: Attrs) => {
      const words = this._playWords(p);
      const score = p.score
        ? html`<span class="pl-sc"
            ><b class=${p.home ? "on" : ""}>${p.score[0]}</b><i>–</i><b class=${p.home ? "" : "on"}>${p.score[1]}</b></span
          >`
        : nothing;
      if (p.home === null || p.home === undefined) {
        return html`<div class="pl-row mid" role="listitem"><span class="pl-both">${words} · ${p.clock}</span></div>`;
      }
      const side = p.home ? homeSide : awaySide;
      const who = p.who ? short(p.who) : (a[`${side}_name`] ?? clubCode(a[`${side}_abbr`]));
      return html`<div
        class="pl-row ${p.home ? "home" : "away"} ${p.score ? "basket" : ""}"
        role="listitem"
        style=${this._toneStyle(a, side)}
      >
        <span class="pl-cell"><b class="pl-who">${who}</b><span class="pl-what">${words}</span></span>
        <span class="pl-mid">${score}<span class="pl-t">${p.clock}</span></span>
      </div>`;
    };
    return html`<div class="pls">
      ${
        latest > 1
          ? html`<div class="chips" role="tablist" aria-label="Quarter">
              ${Array.from({ length: latest }, (_, i) => latest - i).map(
                (q) =>
                  html`<button
                    role="tab"
                    aria-selected=${q === quarter ? "true" : "false"}
                    @click=${() => {
                      this._playsQuarter = q === latest ? null : q;
                      this._playsAll = false;
                    }}
                  >
                    ${label(q)}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      <div class="chips" role="tablist" aria-label="Which plays">
        ${([false, true] as const).map(
          (baskets) =>
            html`<button
              role="tab"
              aria-selected=${this._playsBaskets === baskets ? "true" : "false"}
              @click=${() => (this._playsBaskets = baskets)}
            >
              ${baskets ? "Baskets only" : "All plays"}
            </button>`,
        )}
      </div>
      ${runText ? html`<span class="run">${runText}</span>` : nothing}
      <div class="sbox pl-box" role="list" aria-label="Plays">
        ${plays.map(row)}
        ${
          plays.length
            ? nothing
            : html`<div class="foot">
                ${full?.failed ? "These plays couldn't be loaded. Try again in a moment." : known ? "No baskets yet." : "Loading…"}
              </div>`
        }
      </div>
      ${
        more || this._playsAll
          ? html`<button class="wide" @click=${() => (this._playsAll = !this._playsAll)}>
              ${this._playsAll ? "Show fewer" : "Show the whole quarter"}
            </button>`
          : nothing
      }
    </div>`;
  }

  private _renderPlayers(state: string, a: Attrs) {
    const box: Attrs | undefined = a.box_score;
    if (box?.team?.length || box?.opponent?.length) return this._renderBoxScore(state, a);
    // An older integration without the full box score: the top performers, as before.
    const players: Attrs[] = a.top_players?.team ?? [];
    if (!players.length) return nothing;
    const list = players.slice(0, state === "IN" ? 3 : 4);
    return html`<div>
      <div class="section-title">
        ${state === "IN" ? "Leaders" : "Top performers"} (PIR)
      </div>
      <div class="players">
        <span class="h">Player</span><span class="h">PTS</span
        ><span class="h">REB</span><span class="h">AST</span
        ><span class="h">PIR</span>
        ${list.map(
          (p) =>
            html`<span class="pname"
                ><b>${p.name}</b> <span class="num">#${p.number}</span></span
              >
              <span class="n">${p.points ?? "–"}</span
              ><span class="n">${p.rebounds ?? "–"}</span
              ><span class="n">${p.assists ?? "–"}</span
              ><span class="n">${p.pir ?? "–"}</span>`,
        )}
      </div>
    </div>`;
  }

  /** Every player of both clubs, two lines each so nothing scrolls sideways; your players open their page. */
  private _renderBoxScore(state: string, a: Attrs) {
    const side = this._boxSide;
    const all: Attrs[] = a.box_score?.[side] ?? [];
    const played = all
      .filter((p) => p.minutes)
      .sort((x, y) => Number(y.starter) - Number(x.starter) || y.pir - x.pir);
    const dnp = all.filter((p) => !p.minutes);
    const tot: Attrs | undefined = a.game_stats?.[side];
    // Only your own roster has a player page.
    const st = this._state(this._statsId());
    const roster = new Set<string>(
      (st?.attributes?.roster?.players ?? []).map((p: Attrs) => p.code),
    );
    const open = (code: string) => {
      this._player = code;
      this._tab = "stats";
      this._statsTab = "players";
      this._playersView = "roster";
    };
    // The best of each column (all of them on a tie), in the club's colour.
    const best = (key: string) => Math.max(0, ...played.map((p) => p[key] ?? 0));
    const tops: Record<string, number> = Object.fromEntries(
      ["points", "rebounds", "assists", "pir"].map((k) => [k, best(k)]),
    );
    const cell = (p: Attrs, key: string, bold = false) =>
      html`<span class="${bold ? "b" : ""} ${p[key] > 0 && p[key] === tops[key] ? "top" : ""}">${p[key]}</span>`;
    const name = (p: Attrs) => {
      // Only where the card has tabs to take you to the player's page.
      const tabs = (this._config.view ?? "tabs") === "tabs";
      return tabs && side === "team" && p.code && roster.has(p.code)
        ? html`<button class="bs-name link" @click=${() => open(p.code)}>${p.name}</button>`
        : html`<span class="bs-name">${p.name}</span>`;
    };
    // Shots only if any were taken, and the rest only if there is some.
    const detail = (p: Attrs) => {
      const shots = (
        [
          ["2P", p.fg2],
          ["3P", p.fg3],
          ["FT", p.ft],
        ] as [string, number[] | undefined][]
      ).filter(([, v]) => v?.[1]);
      const rest = (
        [
          ["stl", p.steals],
          ["blk", p.blocks],
          ["to", p.turnovers],
          ["pf", p.fouls],
        ] as [string, number][]
      ).filter(([, v]) => v);
      return html`${p.minutes}${shots.map(([l, v]) => html` · ${l} <b>${v![0]}/${v![1]}</b>`)}${rest.map(
        ([l, v]) => ` · ${v} ${l}`,
      )}`;
    };
    const player = (p: Attrs) =>
      html`<div class="bs-line">
        <div class="bs-row">
          <span class="bs-no ${p.starter ? "started" : ""}">${p.number}</span>${name(p)}${cell(p, "points", true)}${cell(
            p,
            "rebounds",
          )}${cell(p, "assists")}${cell(p, "pir", true)}
        </div>
        <div class="bs-more">
          <div class="bs-bar" aria-hidden="true">
            <span style=${`width:${tops.points ? Math.round((100 * (p.points ?? 0)) / tops.points) : 0}%`}></span>
          </div>
          <div class="bs-sub">${detail(p)}</div>
        </div>
      </div>`;
    const group = (title: string, players: Attrs[]) =>
      players.length
        ? html`<div class="bs-row h">
              <span class="bs-group">${title}</span><span>PTS</span><span>REB</span><span>AST</span><span>PIR</span>
            </div>
            ${players.map(player)}`
        : nothing;
    const sideName = (k: "team" | "opponent") => a[`${k}_name`] ?? a[`${k}_abbr`] ?? k;
    return html`<div class="sbox bs" role="group" aria-label="Box score" style=${this._toneStyle(a, side)}>
      <div class="seg clubs" role="tablist" aria-label="Team">
        ${(["team", "opponent"] as const).map(
          (k) =>
            html`<button
              role="tab"
              aria-selected=${side === k ? "true" : "false"}
              style=${this._toneStyle(a, k)}
              @click=${() => (this._boxSide = k)}
            >
              ${sideName(k)} <span class="pts">${a[`${k}_score`] ?? ""}</span>
            </button>`,
        )}
      </div>
      ${group("Starters", played.filter((p) => p.starter))}
      ${group("Bench", played.filter((p) => !p.starter))}
      ${
        tot
          ? html`<div class="bs-line total">
              <div class="bs-row">
                <span class="bs-group">Team</span><span>${tot.points ?? "–"}</span
                ><span>${tot.rebounds ?? "–"}</span
                ><span>${tot.assists ?? "–"}</span><span>${tot.pir ?? "–"}</span>
              </div>
              <div class="bs-sub">
                2P ${tot.fg2} · 3P ${tot.fg3} · FT ${tot.ft} · ${tot.steals ?? 0}
                stl · ${tot.turnovers ?? 0} to · ${tot.fouls ?? 0} pf
              </div>
            </div>`
          : nothing
      }
      ${
        dnp.length
          ? html`<div class="foot">
              Did not play: ${dnp.map((p) => p.name).join(", ")}
            </div>`
          : nothing
      }
      ${state === "IN" ? html`<div class="foot">Updates with the live score.</div>` : nothing}
    </div>`;
  }

  private _renderFoot(state: string, a: Attrs) {
    const parts: string[] = [];
    if (a.neutral_site) parts.push("Neutral venue");
    if (a.venue) parts.push(titleCase(a.venue));
    if (state !== "PRE" && a.attendance)
      parts.push(
        `${Number(a.attendance).toLocaleString(this._locale().lang)} fans`,
      );
    if (state === "PRE" && a.capacity)
      parts.push(
        `${Number(a.capacity).toLocaleString(this._locale().lang)} seats`,
      );
    if (state === "IN" && (a.team_fouls ?? null) !== null)
      parts.push(`Fouls ${a.team_fouls}–${a.opponent_fouls}`);
    if (state === "POST" && a.next_game?.date) {
      parts.push(
        `Next: ${a.next_game.homeaway === "home" ? "vs" : "@"} ${clubCode(a.next_game.opponent_abbr)}, ${this._fmtDay(a.next_game.date)}`,
      );
    }
    return parts.length
      ? html`<div class="foot">${parts.join(" · ")}</div>`
      : nothing;
  }

  // --------------------------------------------------------------- compact

  private _moreInfo = () => this._moreInfoFor(this._entity);

  private _moreInfoFor(entityId: string) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _renderCompact(state: string, a: Attrs) {
    if (state === "NOT_FOUND" || !a.team_abbr) {
      return html`<div class="compact">
        <div class="cm">
          <span class="cs">${a.api_message ?? "No game found."}</span>
        </div>
      </div>`;
    }
    const us = this._side(a, "team");
    const them = this._side(a, "opponent");
    const [left, right] = us.homeaway === "away" ? [them, us] : [us, them];
    const crest = (s: ReturnType<typeof this._side>) =>
      safeImage(s.logo) && !this._broken.has(s.logo)
        ? html`<img
            class="c-crest"
            src=${s.logo}
            alt=""
            referrerpolicy="no-referrer"
            @error=${() => (this._broken = new Set([...this._broken, s.logo]))}
          />`
        : html`<span class="c-crest fallback">${clubCode(s.code)}</span>`;
    let main: TemplateResult;
    let sub: string;
    let pill: TemplateResult;
    const round = a.round_name ?? (a.round ? `Round ${a.round}` : "");
    if (state === "PRE") {
      main = html`<span class="cmain">${clubCode(left.code)} vs ${clubCode(right.code)}</span>`;
      sub = [
        a.date ? `${this._fmtDay(a.date)} · ${this._fmtTime(a.date)}` : "",
        round,
      ]
        .filter(Boolean)
        .join(" · ");
      pill = html`<span class="pill countdown">${this._kickoffIn(a)}</span>`;
    } else {
      const l = left.score ?? 0;
      const r = right.score ?? 0;
      main = html`<span class="cmain score-line"
        >${clubCode(left.code)} <b class=${l < r ? "trailing" : ""}>${l}</b> –
        <b class=${r < l ? "trailing" : ""}>${r}</b> ${clubCode(right.code)}</span
      >`;
      if (state === "IN") {
        sub = a.last_play ?? round;
        // Compact: a break, timeout or challenge takes the clock's place.
        pill = html`<span class="pill live"
          ><span class="dot"></span>${this._timeoutLabel(a) ?? this._clockEl(a, "", "LIVE")}</span
        >`;
      } else {
        const won = a.team_winner === true;
        sub =
          a.series?.status ??
          (a.next_game?.date
            ? `Next: ${a.next_game.homeaway === "home" ? "vs" : "@"} ${clubCode(a.next_game.opponent_abbr)}, ${this._fmtDay(a.next_game.date)}`
            : round);
        if (a.series?.status) sub = `${round} · ${sub}`;
        pill = html`<span class="pill ${won ? "win" : "loss"}"
          >Final · ${won ? "W" : "L"}</span
        >`;
      }
    }
    return html`<div class="compact">
      <div class="crests">${crest(left)}${crest(right)}</div>
      <div class="cm">${main}<span class="cs">${sub}</span></div>
      ${pill}
    </div>`;
  }

  // ------------------------------------------------------ live situation

  /** Timeouts left and team fouls this quarter, with BONUS on the side that shoots free throws. */
  private _renderSituation(a: Attrs) {
    const left: Attrs | null = a.timeouts_left ?? null;
    const fouls: Attrs | null = a.quarter_fouls ?? null;
    if (!left && !fouls) return nothing;
    const us = this._side(a, "team");
    const [l, r] =
      us.homeaway === "away"
        ? (["opponent", "team"] as const)
        : (["team", "opponent"] as const);
    const q = Number(a.quarter) || 0;
    const allowed = q >= 5 ? 1 : q >= 3 ? 3 : 2;
    const dots = (side: "team" | "opponent", align: string) => {
      const n = left?.[side] ?? 0;
      return html`<span
        class="tdots ${align}"
        role="img"
        aria-label=${`${n} of ${allowed} timeouts left`}
        >${Array.from({ length: allowed }, (_, i) => html`<span class="tdot ${i < n ? "on" : ""}"></span>`)}</span
      >`;
    };
    const bonus = (side: "team" | "opponent") =>
      a.bonus === side || a.bonus === "both"
        ? html`<span class="bonus">BONUS</span>`
        : nothing;
    const period = q >= 5 ? "OT" : q ? `Q${q}` : "";
    return html`<div class="panel situation">
      ${
        left
          ? html`${dots(l, "start")}<span class="mid">Timeouts left</span
              >${dots(r, "end")}`
          : nothing
      }
      ${
        fouls
          ? html`<span class="fl"><b>${fouls[l] ?? 0}</b>${bonus(l)}</span
              ><span class="mid">Team fouls${period ? ` · ${period}` : ""}</span
              ><span class="fl end">${bonus(r)}<b>${fouls[r] ?? 0}</b></span>`
          : nothing
      }
    </div>`;
  }

  private _renderOfficials(a: Attrs) {
    const coaches = a.coaches;
    const refs: string[] = a.referees ?? [];
    if (!coaches && !refs.length) return nothing;
    const us = this._side(a, "team");
    const order =
      us.homeaway === "away" ? ["opponent", "team"] : ["team", "opponent"];
    const names = coaches ? order.map((k) => coaches[k]).filter(Boolean) : [];
    return html`<div class="officials">
      ${names.length ? html`<span class="k">Coaches</span><span>${names.join(" · ")}</span>` : nothing}
      ${refs.length ? html`<span class="k">Referees</span><span>${refs.join(", ")}</span>` : nothing}
    </div>`;
  }

  /** A short burst of confetti in the team colour when your team wins. */
  private _renderConfetti() {
    // Fixed positions and delays, so it looks the same every time.
    const bits = [
      [6, 0.0, 7, 0],
      [14, 0.15, 5, 1],
      [23, 0.05, 8, 0],
      [31, 0.3, 6, 1],
      [40, 0.1, 7, 0],
      [48, 0.25, 5, 1],
      [57, 0.0, 8, 0],
      [65, 0.2, 6, 1],
      [73, 0.35, 7, 0],
      [81, 0.1, 5, 1],
      [89, 0.28, 8, 0],
      [95, 0.05, 6, 1],
      [10, 0.45, 6, 0],
      [36, 0.5, 5, 1],
      [61, 0.42, 7, 0],
      [86, 0.55, 6, 1],
    ];
    return html`<div class="confetti" aria-hidden="true">
      ${bits.map(
        ([x, d, size, alt]) =>
          html`<i
            class=${alt ? "alt" : ""}
            style=${`left:${x}%;animation-delay:${d}s;width:${size}px;height:${size * (alt ? 1 : 1.6)}px`}
          ></i>`,
      )}
    </div>`;
  }

  // ------------------------------------------------------------ postseason

  private _renderSeries(state: string, a: Attrs) {
    const se = a.series;
    if (!se?.games?.length) return nothing;
    const n = se.best_of ?? 5;
    const cells = Array.from({ length: n }, (_, i) => se.games[i]);
    return html`<div class="panel series">
      <div class="head">
        <b class="series-status">${se.status}</b>
        <span class="eyebrow">Best of ${n}</span>
      </div>
      <div class="series-games">
        ${cells.map((g: Attrs | undefined, i) => {
          if (!g) {
            return html`<div class="sg none">
              <span class="n">G${i + 1}</span
              ><span class="r">${se.decided ? "not needed" : "if needed"}</span>
            </div>`;
          }
          if (!g.played) {
            const current =
              g.game_number === se.game_number && state !== "POST";
            return html`<div class="sg ${current ? "current" : ""}">
              <span class="n">G${i + 1}</span
              ><span class="r">${g.date ? this._fmtDay(g.date) : ""}</span>
            </div>`;
          }
          return html`<div
            class="sg ${g.game_number === se.game_number ? "current" : ""}"
          >
            <span class="n">G${i + 1}</span
            ><span class="r"
              ><span class="chip small ${g.won ? "W" : "L"}"
                >${g.won ? "W" : "L"}</span
              >${g.team_score}-${g.opponent_score}</span
            >
          </div>`;
        })}
      </div>
    </div>`;
  }

  /** Final Four preview: each side's way there, from the bracket. */
  private _renderRoad(a: Attrs) {
    const st = this._state(this._standingsId())?.attributes ?? {};
    const b: Attrs | null = st.bracket ?? null;
    const table: Attrs[] = st.table ?? [];
    if (!b) return nothing;
    const us = this._side(a, "team");
    const them = this._side(a, "opponent");
    const [left, right] = us.homeaway === "away" ? [them, us] : [us, them];
    const result = (code: string, g: Attrs | undefined) => {
      if (!g?.played) return "–";
      const mine = g.home === code;
      const other = mine ? g.away : g.home;
      const [x, y] = mine
        ? [g.home_score, g.away_score]
        : [g.away_score, g.home_score];
      return `${x > y ? "W" : "L"} ${x}-${y} ${clubCode(other)}`;
    };
    const semi = (code: string) =>
      b.final_four?.semifinals?.find(
        (g: Attrs) => g.home === code || g.away === code,
      );
    const series = (code: string) => {
      const s = (b.playoffs ?? []).find(
        (p: Attrs) => p.top?.code === code || p.bottom?.code === code,
      );
      if (!s) return "–";
      const [me, other] =
        s.top.code === code ? [s.top, s.bottom] : [s.bottom, s.top];
      return `${me.wins}-${other?.wins ?? 0} ${clubCode(other?.code)}`;
    };
    const rec = (code: string) => {
      const r = table.find((t) => t.code === code);
      return r ? `${r.wins}-${r.losses}` : "–";
    };
    const isFinal = /Championship/.test(a.round_name ?? "");
    const rows: [string, string, string][] = [
      ...(isFinal
        ? ([
            [
              "Semifinal",
              result(left.code, semi(left.code)),
              result(right.code, semi(right.code)),
            ],
          ] as [string, string, string][])
        : []),
      ["Playoffs", series(left.code), series(right.code)],
      ["Regular season", rec(left.code), rec(right.code)],
    ];
    return html`<div class="panel compare">
      ${rows.map(([k, l, r]) => html`<span>${l}</span><span class="mid">${k}</span><span class="r">${r}</span>`)}
    </div>`;
  }

  private _renderBracket(st: Attrs) {
    const b: Attrs = st.bracket;
    if (b.knockout?.length) return this._renderKnockout(st);
    const me = st.team_abbr;
    const seeds: Attrs = b.seeds ?? {};
    const side = (code: string, score: any, win: boolean, seed?: number) =>
      html`<div class="bside ${win ? "w" : "dim"}">
        <span class="seed">${seed ?? seeds[code] ?? ""}</span
        >${this._mini(code, st)}<span class="c">${clubCode(code)}</span
        ><span class="s">${score ?? ""}</span>
      </div>`;
    const game = (g: Attrs, label: string) =>
      html`<div class="bbox ${g.home === me || g.away === me ? "me" : ""}">
        <div class="bl">${label}</div>
        ${side(g.home, g.played ? g.home_score : null, g.winner === g.home)}
        ${side(g.away, g.played ? g.away_score : null, g.winner === g.away)}
      </div>`;
    const ff = b.final_four ?? {};
    return html`
      ${
        b.play_in?.length
          ? html`<div>
              <div class="section-title">Play-in</div>
              <div class="bgrid three">
                ${b.play_in.map((g: Attrs) => game(g, g.label ?? "Play-in"))}
              </div>
            </div>`
          : nothing
      }
      ${
        b.playoffs?.length
          ? html`<div>
              <div class="section-title">
                Playoffs · best of ${b.playoffs[0].best_of ?? 5}
              </div>
              <div class="bgrid">
                ${b.playoffs.map((s: Attrs) => {
                  const mine = s.top?.code === me || s.bottom?.code === me;
                  const label = s.winner
                    ? `${clubCode(s.winner)} win ${Math.max(s.top.wins, s.bottom?.wins ?? 0)}-${Math.min(s.top.wins, s.bottom?.wins ?? 0)}`
                    : s.top.wins === (s.bottom?.wins ?? 0)
                      ? `Tied ${s.top.wins}-${s.top.wins}`
                      : `${clubCode(s.top.wins > (s.bottom?.wins ?? 0) ? s.top.code : s.bottom.code)} lead ${Math.max(s.top.wins, s.bottom?.wins ?? 0)}-${Math.min(s.top.wins, s.bottom?.wins ?? 0)}`;
                  return html`<div class="bbox ${mine ? "me" : ""}">
                    <div class="bl">Playoff ${s.group} · ${label}</div>
                    ${side(s.top.code, s.top.wins, s.winner === s.top.code, s.top.seed)}
                    ${s.bottom ? side(s.bottom.code, s.bottom.wins, s.winner === s.bottom.code, s.bottom.seed) : nothing}
                  </div>`;
                })}
              </div>
            </div>`
          : nothing
      }
      ${
        ff.semifinals?.length || ff.final
          ? html`<div>
              <div class="head" style="margin-bottom:6px">
                <span class="section-title" style="margin:0">Final Four</span>
                <span class="foot">${ff.venue ? titleCase(ff.venue) : ""}</span>
              </div>
              <div class="bgrid">
                ${(ff.semifinals ?? []).map((g: Attrs) => game(g, `Semifinal${g.date ? ` · ${this._fmtShort(g.date)}` : ""}`))}
              </div>
              ${ff.final ? html`<div style="margin-top:6px">${game(ff.final, `Championship game${ff.final.date ? ` · ${this._fmtShort(ff.final.date)}` : ""}`)}</div>` : nothing}
              ${ff.third_place ? html`<div style="margin-top:6px">${game(ff.third_place, "Third place")}</div>` : nothing}
            </div>`
          : nothing
      }
    `;
  }

  /** Knockout rounds (the EuroCup): each round's series, and places still to be decided. */
  private _renderKnockout(st: Attrs) {
    const me = st.team_abbr;
    const rounds: Attrs[] = st.bracket.knockout;
    const side = (s: Attrs, win: boolean) =>
      html`<div class="bside ${win ? "w" : "dim"}">
        <span class="seed">${s.seed ?? ""}</span>${this._mini(s.code, st)}<span
          class="c"
          >${clubCode(s.code)}</span
        ><span class="s">${s.wins}</span>
      </div>`;
    const status = (s: Attrs) => {
      const a = s.top.wins;
      const z = s.bottom?.wins ?? 0;
      if (s.winner)
        return `${clubCode(s.winner)} win ${Math.max(a, z)}-${Math.min(a, z)}`;
      if (a === z) return a ? `Tied ${a}-${z}` : `Best of ${s.best_of}`;
      return `${clubCode(a > z ? s.top.code : s.bottom.code)} lead ${Math.max(a, z)}-${Math.min(a, z)}`;
    };
    return html`${rounds.map((r) => {
      const open = Math.max(0, (r.size ?? 0) - r.series.length);
      const boxes = [
        ...r.series.map((s: Attrs, i: number) => {
          const mine = s.top?.code === me || s.bottom?.code === me;
          return html`<div class="bbox ${mine ? "me" : ""}">
            <div class="bl">${r.size > 1 ? `${i + 1} · ` : ""}${status(s)}</div>
            ${side(s.top, s.winner === s.top.code)}
            ${s.bottom ? side(s.bottom, s.winner === s.bottom.code) : nothing}
          </div>`;
        }),
        ...Array.from(
          { length: open },
          () =>
            html`<div class="bbox tbd">
              <div class="bl">To be decided</div>
            </div>`,
        ),
      ];
      return html`<div>
        <div class="section-title">${r.name} · best of ${r.best_of}</div>
        <div class="bgrid ${r.size === 1 ? "one" : ""}">${boxes}</div>
      </div>`;
    })}`;
  }

  /** A round's games under a heading per day ("Thursday 3 Dec"), in the user's time zone. */
  private _roundDays(games: Attrs[]): [string, Attrs[]][] {
    const { lang, tz } = this._locale();
    const fmt = dateFormat(lang, {
      weekday: "long",
      day: "numeric",
      month: "short",
      timeZone: tz,
    });
    const days: [string, Attrs[]][] = [];
    for (const g of games) {
      const day = g.date ? fmt.format(new Date(g.date)) : "";
      const last = days.at(-1);
      if (last && last[0] === day) last[1].push(g);
      else days.push([day, [g]]);
    }
    return days;
  }

  /** The days a round is played on: "3 – 4 Dec", "30 Nov – 2 Dec", "4 Dec". */
  private _fmtRange(dates: string[]): string {
    if (!dates.length) return "";
    const sorted = [...dates].sort();
    const { lang, tz } = this._locale();
    const fmt = dateFormat(lang, {
      day: "numeric",
      month: "short",
      timeZone: tz,
    });
    const first = new Date(sorted.at(0)!);
    const last = new Date(sorted.at(-1)!);
    if (fmt.format(first) === fmt.format(last)) return fmt.format(first);
    return typeof fmt.formatRange === "function"
      ? fmt.formatRange(first, last)
      : `${fmt.format(first)} – ${fmt.format(last)}`;
  }

  private _fmtShort(iso: string): string {
    const { lang, tz } = this._locale();
    return dateFormat(lang, {
      day: "numeric",
      month: "short",
      timeZone: tz,
    }).format(new Date(iso));
  }

  /** A small crest from the standings table or the round scoreboard. */
  private _mini(code: string, st: Attrs) {
    const url =
      (st.table ?? []).find((r: Attrs) => r.code === code)?.crest ??
      st.scoreboard?.crests?.[code];
    return safeImage(url) && !this._broken.has(url)
      ? html`<img
          class="mini-crest"
          src=${url}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          @error=${() => (this._broken = new Set([...this._broken, url]))}
        />`
      : html`<span class="mini-crest fallback" aria-hidden="true"></span>`;
  }

  // ----------------------------------------------------------- standings

  private _renderStandings(a: Attrs) {
    const st = this._state(this._standingsId());
    const at: Attrs = st?.attributes ?? {};
    const table: Attrs[] = at.table ?? [];
    const bracket =
      at.bracket?.playoffs?.length ||
      at.bracket?.play_in?.length ||
      at.bracket?.knockout?.length
        ? at.bracket
        : null;
    if (!table.length && !bracket)
      return html`<div class="empty-state">
        Standings aren't available yet.
      </div>`;
    const showBracket = bracket && this._standingsTab === "bracket";
    const champion = bracket?.champion;
    return html`
      <div class="head">
        <span class="eyebrow"
          >${at.competition ?? "EuroLeague"}
          ${bracket ? `${seasonLabel(at.season)} · postseason` : at.group ? `Group ${at.group}` : "standings"}</span
        >
        ${
          champion
            ? html`<span class="pill live">Champion ${champion}</span>`
            : html`<span class="pill"
                >${at.round ? `After round ${at.round}` : ""}</span
              >`
        }
      </div>
      ${
        bracket
          ? html`<div class="subtabs" role="tablist">
              ${(["bracket", "table"] as const).map(
                (key) =>
                  html`<button
                    role="tab"
                    aria-selected=${this._standingsTab === key ? "true" : "false"}
                    @click=${() => (this._standingsTab = key)}
                  >
                    ${key === "bracket" ? "Bracket" : "Table"}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${showBracket ? this._renderBracket({ ...at, team_abbr: a.team_abbr ?? at.team_abbr }) : this._renderTable(a, at, table)}
    `;
  }

  private _renderTable(a: Attrs, at: Attrs, table: Attrs[]) {
    const me = a.team_abbr ?? at.team_abbr;
    // The EuroCup is played in groups: show the team's own group.
    const group: string | null = at.group ?? null;
    const full = group ? table.filter((r) => r.group === group) : table;
    const playoffLine: number = at.lines?.playoffs ?? 6;
    const playInLine: number | null = at.lines
      ? (at.lines.play_in ?? null)
      : 10;
    let rows = full;
    const limit = this._config.standings_rows;
    if (limit && limit < full.length) {
      const idx = Math.max(
        0,
        full.findIndex((r) => r.code === me),
      );
      const start = Math.min(
        Math.max(0, idx - Math.floor(limit / 2)),
        full.length - limit,
      );
      rows = full.slice(start, start + limit);
    }
    const cut = (r: Attrs, i: number) => {
      const next = rows[i + 1];
      if (!next || (r.position !== playoffLine && r.position !== playInLine))
        return nothing;
      return html`<div class="cutline" role="presentation">
        <span></span
        >${r.position === playoffLine ? "Playoff line" : "Play-in line"}<span
        ></span>
      </div>`;
    };
    return html`
      <div class="standings" role="table">
        <div class="srow header" role="row">
          <span role="columnheader">#</span><span role="columnheader">Team</span
          ><span class="num" role="columnheader">W-L</span
          ><span class="num" role="columnheader" aria-label="Point difference">+/−</span
          ><span class="num" role="columnheader">Last 5</span>
        </div>
        ${rows.map(
          (r, i) =>
            html`<div class="srow ${r.code === me ? "me" : ""}" role="row">
                <span class="pos ${r.zone ?? ""}" role="cell">${r.position}</span>
                <span class="tn" role="cell"
                  >${r.crest && !this._broken.has(r.crest) ? this._crest(r.crest, r.code, "") : nothing}<span
                    >${r.name}</span
                  ></span
                >
                <span class="num" role="cell">${r.wins}-${r.losses}</span>
                <span class="num" role="cell">${signed(r.point_diff)}</span>
                ${r.last5?.length ? this._form(r.last5, true, "cell") : html`<span role="cell"></span>`}
              </div>
              ${cut(r, i)}`,
        )}
      </div>
      <div class="legend">
        <span
          ><i style="background:var(--elt-zone-playoffs)"></i>Playoffs
          (1–${playoffLine})</span
        >
        ${
          playInLine
            ? html`<span
                ><i style="background:var(--elt-zone-playin)"></i>Play-in
                (${playoffLine + 1}–${playInLine})</span
              >`
            : nothing
        }
      </div>
    `;
  }

  // --------------------------------------------------------------- stats

  // ------------------------------------------------- head to head, score flow

  private _renderH2H(a: Attrs) {
    const h = a.head_to_head;
    if (!h?.meetings?.length) return nothing;
    const lead =
      h.wins === h.losses
        ? `Level ${h.wins}-${h.losses}`
        : `${clubCode(h.wins > h.losses ? a.team_abbr : h.opponent_abbr)} leads ${Math.max(h.wins, h.losses)}-${Math.min(h.wins, h.losses)}`;
    return html`<div>
      <div class="head" style="margin-bottom:4px">
        <span class="section-title" style="margin:0"
          >Head to head · last ${h.meetings.length}</span
        >
        <span style="font-size:13px">${lead}</span>
      </div>
      <div class="h2h">
        ${h.meetings.map((m: Attrs) => {
          const [hc, hs, ac, as] =
            m.homeaway === "home"
              ? [a.team_abbr, m.team_score, h.opponent_abbr, m.opponent_score]
              : [h.opponent_abbr, m.opponent_score, a.team_abbr, m.team_score];
          return html`<div class="h2h-row">
            <span class="d">${m.date ? this._fmtDate(m.date) : ""}</span>
            <span
              ><span class=${hs > as ? "w" : "dim"}>${clubCode(hc)} ${hs}</span> –
              <span class=${as > hs ? "w" : "dim"}>${as} ${clubCode(ac)}</span></span
            >
            <span class="chip ${m.won ? "W" : "L"}">${m.won ? "W" : "L"}</span>
          </div>`;
        })}
      </div>
      <div class="foot" style="margin-top:6px">
        Average margin ${signed(h.average_margin)}
      </div>
    </div>`;
  }

  private _fmtDate(iso: string): string {
    const { lang, tz } = this._locale();
    return dateFormat(lang, {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: tz,
    }).format(new Date(iso));
  }

  private _renderFlow(state: string, a: Attrs) {
    const f = a.score_flow;
    const team: number[] = f?.team ?? [];
    const opp: number[] = f?.opponent ?? [];
    if (team.length < 2) return nothing;
    const diffs = team.map((t, i) => t - (opp[i] ?? 0));
    const minutes = Math.max(40, diffs.length - 1);
    const W = 400;
    const H = 140;
    const up = Math.max(5, ...diffs);
    const down = Math.max(5, ...diffs.map((d) => -d));
    const zero = 8 + ((H - 16) * up) / (up + down);
    const k = (H - 16) / (up + down);
    const x = (m: number) => ((m / minutes) * W).toFixed(1);
    const y = (d: number) => (zero - d * k).toFixed(1);
    const line = diffs.map((d, m) => `${x(m)},${y(d)}`).join(" ");
    const area = `M 0,${zero.toFixed(1)} L ${diffs.map((d, m) => `${x(m)},${y(d)}`).join(" L ")} L ${x(diffs.length - 1)},${zero.toFixed(1)} Z`;
    const quarters = [10, 20, 30, ...(minutes > 40 ? [40] : [])];
    const id = `flow-${a.game_code ?? "x"}`;
    const label = `Score flow: largest ${clubCode(a.team_abbr)} lead ${f.largest_lead ?? 0}, largest ${clubCode(a.opponent_abbr)} lead ${f.largest_deficit ?? 0}`;
    return html`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0">Score flow</span>
        <span class="legend">
          <span
            ><i style="background:var(--elt-accent)"></i>${clubCode(a.team_abbr)}
            ahead</span
          >
          <span
            ><i style="background:var(--elt-other)"></i>${clubCode(a.opponent_abbr)}
            ahead</span
          >
        </span>
      </div>
      <svg
        class="chart"
        viewBox="0 0 ${W} ${H + 14}"
        role="img"
        aria-label=${label}
      >
        <defs>
          <clipPath id="${id}-up">
            <rect x="0" y="0" width=${W} height=${zero}></rect>
          </clipPath>
          <clipPath id="${id}-dn">
            <rect x="0" y=${zero} width=${W} height=${H}></rect>
          </clipPath>
        </defs>
        ${quarters.map((q) => svg`<line class="grid" x1=${x(q)} y1="4" x2=${x(q)} y2=${H - 4}></line>`)}
        <path d=${area} class="area-up" clip-path="url(#${id}-up)"></path>
        <path d=${area} class="area-down" clip-path="url(#${id}-dn)"></path>
        <line class="zero" x1="0" y1=${zero} x2=${W} y2=${zero}></line>
        <polyline class="flow" points=${line}></polyline>
        ${[1, 2, 3, 4].map(
          (q) =>
            svg`<text class="axis" x=${x(q * 10 - 5)} y=${H + 12} text-anchor="middle">Q${q}</text>`,
        )}
      </svg>
      <div class="facts">
        <div class="tile small">
          <div class="k">Biggest lead</div>
          <div class="v">
            ${f.largest_lead ? `+${f.largest_lead} · ${f.largest_lead_minute}'` : "–"}
          </div>
        </div>
        <div class="tile small">
          <div class="k">${clubCode(a.opponent_abbr)} biggest</div>
          <div class="v">
            ${f.largest_deficit ? `+${f.largest_deficit} · ${f.largest_deficit_minute}'` : "–"}
          </div>
        </div>
        <div class="tile small">
          <div class="k">${state === "IN" ? "Now" : "Final margin"}</div>
          <div class="v">
            ${signed(
              // Live: the score's own margin (the flow is read once a minute and can lag it).
              state === "IN" && a.team_score != null && a.opponent_score != null
                ? Number(a.team_score) - Number(a.opponent_score)
                : diffs[diffs.length - 1],
            )}
          </div>
        </div>
      </div>
    </div>`;
  }

  // --------------------------------------------------------------- stats

  private _renderStats(a: Attrs) {
    const st = this._state(this._statsId());
    const at: Attrs = st?.attributes ?? {};
    const pg: Attrs = at.per_game ?? {};
    const standings = this._state(this._standingsId())?.attributes ?? {};
    const row = (standings.table ?? []).find(
      (r: Attrs) => r.code === (a.team_abbr ?? at.team_abbr),
    );
    const right =
      this._statsTab === "shots" && at.shot_zones
        ? at.shot_zones.total_games > at.shot_zones.games
          ? `${at.shot_zones.games} of ${at.shot_zones.total_games} games · ${at.shot_zones.attempts} shots`
          : `${at.shot_zones.games} games · ${at.shot_zones.attempts} shots`
        : this._statsTab === "players" && at.roster?.players?.length
          ? `${at.roster.players.length} players`
          : this._statsTab === "form" && row
            ? `${row.wins}-${row.losses} · ${row.position}${ordinalSuffix(row.position)}`
            : // Team and Vs: the round, like the standings.
              (this._statsTab === "team" || this._statsTab === "vs") &&
                standings.round
              ? `After round ${standings.round}`
              : pg.games_played
              ? `Per game · ${pg.games_played} GP`
              : "";
    const tabs: [StatsTab, string][] = [
      ["team", "Team"],
      ["form", "Form"],
      ["players", "Players"],
      ["shots", "Shots"],
      ["vs", "Vs"],
    ];
    return html`
      <div class="head">
        <span class="eyebrow"
          >${a.team_name ?? ""} · ${seasonLabel(at.season)}</span
        >
        <span class="pill">${right}</span>
      </div>
      <div class="subtabs" role="tablist">
        ${tabs.map(
          ([key, label]) =>
            html`<button
              role="tab"
              aria-selected=${this._statsTab === key ? "true" : "false"}
              @click=${() => (this._statsTab = key)}
            >
              ${label}
            </button>`,
        )}
      </div>
      ${
        this._statsTab === "form"
          ? this._statsForm(at, standings.table ?? [])
          : this._statsTab === "vs"
            ? this._statsVs(at, a, standings.table ?? [])
            : this._statsTab === "players"
              ? this._statsPlayers(at)
              : this._statsTab === "shots"
                ? this._statsShots(at)
                : this._statsTeam(at)
      }
    `;
  }

  /** Your team against any club: points per game and every league-rank stat, side by side. */
  private _statsVs(at: Attrs, a: Attrs, standings: Attrs[]) {
    const table: Attrs = at.league_table ?? {};
    const clubs: Record<string, Attrs> = table.clubs ?? {};
    const me: string = a.team_abbr ?? at.team_abbr;
    if (!me || !clubs[me] || Object.keys(clubs).length < 2) {
      return html`<div class="empty-state">
        The league table isn't available yet.
      </div>`;
    }
    const lower = new Set<string>(table.lower_is_better ?? []);
    const info = (code: string) => standings.find((r) => r.code === code);
    const byPosition = Object.keys(clubs)
      .filter((c) => c !== me)
      .sort(
        (x, y) =>
          (info(x)?.position ?? 99) - (info(y)?.position ?? 99) ||
          x.localeCompare(y),
      );
    // The next opponent: this game's until it ends, then the following one.
    const upcoming: Attrs =
      this._state(this._entity)?.state === "POST" ? (a.next_game ?? {}) : a;
    const next =
      upcoming.opponent_abbr &&
      upcoming.opponent_abbr !== me &&
      clubs[upcoming.opponent_abbr]
        ? (upcoming.opponent_abbr as string)
        : null;
    const opp =
      this._vsCode && this._vsCode !== me && clubs[this._vsCode]
        ? this._vsCode
        : (next ?? byPosition[0]);
    const name = (code: string) => info(code)?.name ?? code;
    const sub = (code: string) => {
      const r = info(code);
      return r
        ? `${r.position}${ordinalSuffix(r.position)} · ${r.wins}-${r.losses}`
        : "";
    };
    // Top-3 ranks: the main team's in the accent, the other club's in its own colour.
    const rk = (n: number | null, side: "l" | "r") =>
      n
        ? html`<span class="rk ${n <= 3 ? `top ${side}` : ""}">${n}</span>`
        : html`<span></span>`;
    const row = (key: string, label: string) => {
      const l = clubs[me][key];
      const r = clubs[opp][key];
      if (typeof l !== "number" || typeof r !== "number") return null;
      const lBetter = lower.has(key) ? l < r : l > r;
      const rBetter = lower.has(key) ? r < l : r > l;
      const nl = boxRank(table, me, key);
      const nr = boxRank(table, opp, key);
      return html`<div
        class="vsrow"
        role="group"
        aria-label=${`${label}: ${clubCode(me)} ${boxValue(key, l)}${nl ? `, ${nl}${ordinalSuffix(nl)}` : ""}; ${clubCode(opp)} ${boxValue(key, r)}${nr ? `, ${nr}${ordinalSuffix(nr)}` : ""}`}
      >
        <span class="vv ${lBetter ? "b" : ""}">${boxValue(key, l)}</span
        >${rk(nl, "l")}<span class="vk">${label}</span>${rk(nr, "r")}<span
          class="vv r ${rBetter ? "b" : ""}"
          >${boxValue(key, r)}</span
        >
      </div>`;
    };
    const boxes = STAT_BOXES.map(([title, rows]) => {
      const lines = rows.map(([k, label]) => row(k, label)).filter(Boolean);
      return lines.length
        ? html`<div class="sbox" role="group" aria-label=${title}>
            <div class="sbox-h vs3">
              <span>${clubCode(me)}</span><span class="t">${title}</span
              ><span class="r">${clubCode(opp)}</span>
            </div>
            ${lines}
          </div>`
        : nothing;
    });
    const pick = (code: string) => {
      this._vsCode = code;
      this._vsOpen = false;
    };
    const option = (code: string, pos: string, when = "") =>
      html`<button
        role="option"
        aria-selected=${code === opp ? "true" : "false"}
        class=${code === opp ? "on" : ""}
        @click=${() => pick(code)}
      >
        <span class="pos">${pos}</span
        >${this._crest(info(code)?.crest, code, "")}<span class="nm"
          >${name(code)}</span
        >${when ? html`<span class="when">${when}</span>` : nothing}
      </button>`;
    const oppColor = clubAccent(
      (this._config.theme ?? "auto") as ThemeName,
      table.colors?.[opp],
      this.hass?.themes?.darkMode,
    );
    return html`<div
      class="vs"
      style=${safeColor(oppColor) ? `--elt-vs-other:${oppColor}` : ""}
    >
      <div class="vs-teams">
        <div class="vs-side">
          ${this._crest(info(me)?.crest, me)}
          <div>
            <div class="vs-name">${name(me)}</div>
            <div class="vs-sub">${sub(me)}</div>
          </div>
        </div>
        <span class="vs-mid">VS</span>
        <div class="vs-pick">
          <button
            class="vs-side right"
            aria-haspopup="listbox"
            aria-expanded=${this._vsOpen ? "true" : "false"}
            aria-label=${`Compare with ${name(opp)}. Change club`}
            @click=${() => (this._vsOpen = !this._vsOpen)}
          >
            <div>
              <div class="vs-name">
                <span class="nm">${name(opp)}</span
                ><span class="caret" aria-hidden="true">▾</span>
              </div>
              <div class="vs-sub">${sub(opp)}</div>
            </div>
            ${this._crest(info(opp)?.crest, opp)}
          </button>
          ${
            this._vsOpen
              ? html`<div
                    class="vs-scrim"
                    @click=${() => (this._vsOpen = false)}
                  ></div>
                  <div
                    class="vs-list"
                    role="listbox"
                    aria-label="Clubs"
                    @keydown=${(e: KeyboardEvent) => e.key === "Escape" && (this._vsOpen = false)}
                  >
                    ${
                      next
                        ? html`<div class="vs-group">Next opponent</div>
                            ${option(next, "", upcoming.date ? this._fmtDay(upcoming.date) : "")}`
                        : nothing
                    }
                    <div class="vs-group">By table position</div>
                    ${byPosition.map((c) => option(c, String(info(c)?.position ?? "")))}
                  </div>`
              : nothing
          }
        </div>
      </div>
      ${this._renderH2H({ team_abbr: me, head_to_head: at.head_to_head?.[opp] })}
      ${boxes}
      <div class="foot">
        The better side of each row is bold; for points allowed, opponents'
        shooting, turnovers, turnover ratio, fouls committed and blocks
        against, lower is better.
      </div>
    </div>`;
  }

  private _statsTeam(at: Attrs) {
    const pg: Attrs = at.per_game ?? {};
    const table: Attrs = at.league_table ?? {};
    const me: string | undefined = at.team_abbr;
    const mine: Attrs | undefined = me ? table.clubs?.[me] : undefined;
    if (mine) {
      // Five boxes, every figure from the API with its rank among all clubs.
      return STAT_BOXES.map(([title, rows]) => {
        const lines = rows
          .filter(([k]) => typeof mine[k] === "number")
          .map(([k, label]) => {
            const n = boxRank(table, me!, k);
            const teams = Object.values(table.clubs).filter(
              (c: any) => typeof c[k] === "number",
            ).length;
            return html`<div
              class="sbox-r"
              role="group"
              aria-label=${`${label} ${boxValue(k, mine[k])}${n ? `, ${n}${ordinalSuffix(n)} of ${teams}` : ""}`}
            >
              <span class="k">${label}</span
              ><span class="v">${boxValue(k, mine[k])}</span
              >${n ? html`<span class="rk ${n <= 3 ? "top" : ""}">${n}</span>` : html`<span></span>`}
            </div>`;
          });
        return lines.length
          ? html`<div class="sbox" role="group" aria-label=${title}>
              <div class="sbox-h">
                <span class="t">${title}</span><span class="c v">Value</span
                ><span class="c n">#</span>
              </div>
              ${lines}
            </div>`
          : nothing;
      });
    }
    if (!Object.keys(pg).length) {
      return html`<div class="empty-state">
        Season stats aren't available yet.
      </div>`;
    }
    // No league table yet (it comes from the API's team tables): the team's own averages.
    const tile = (k: string, v: any, digits = 1) =>
      html`<div class="tile">
        <div class="k">${k}</div>
        <div class="v">${typeof v === "number" ? v.toFixed(digits) : "–"}</div>
      </div>`;
    return html`<div class="tiles">
      ${tile("Points", pg.points)} ${tile("Rebounds", pg.rebounds)}
      ${tile("Assists", pg.assists)} ${tile("2P%", pg.fg2_pct)}
      ${tile("3P%", pg.fg3_pct)} ${tile("PIR", pg.pir, 0)}
    </div>`;
  }

  /** One of your players: his season in the Team tab's boxes, each figure ranked among the league's players. */
  private _statsPlayer(p: Attrs, pool?: number) {
    const st: Attrs = p.stats ?? {};
    const season: Attrs = p.season ?? {};
    const detail = [
      p.number != null ? `#${p.number}` : null,
      p.position,
      p.country,
      p.height ? `${p.height} cm` : null,
    ]
      .filter(Boolean)
      .join(" · ");
    const games = st.games
      ? [
          `${st.games} games`,
          st.starts != null ? `${st.starts} starts` : null,
          st.minutes != null ? `${st.minutes} min` : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : "";
    const boxes = PLAYER_BOXES.map(([title, rows]) => {
      const lines = rows
        .filter(([k]) => Array.isArray(season[k]))
        .map(([k, label]) => {
          const [v, n] = season[k] as [number, number];
          return html`<div
            class="sbox-r"
            role="group"
            aria-label=${`${label} ${boxValue(k, v)}, ${n}${ordinalSuffix(n)}${pool ? ` of ${pool}` : ""}`}
          >
            <span class="k">${label}</span><span class="v">${boxValue(k, v)}</span
            ><span class="rk ${n <= 3 ? "top" : ""}">${n}</span>
          </div>`;
        });
      return lines.length
        ? html`<div class="sbox" role="group" aria-label=${title}>
            <div class="sbox-h">
              <span class="t">${title}</span><span class="c v">Value</span
              ><span class="c n">#</span>
            </div>
            ${lines}
          </div>`
        : nothing;
    });
    const any = PLAYER_BOXES.some(([, rows]) => rows.some(([k]) => Array.isArray(season[k])));
    return html`<button class="back" @click=${() => (this._player = null)}>
        ‹ Roster
      </button>
      <div class="phead">
        ${
          safeImage(p.headshot) && !this._broken.has(p.headshot)
            ? html`<img
                class="head-shot big"
                src=${p.headshot}
                alt=""
                referrerpolicy="no-referrer"
                @error=${() => (this._broken = new Set([...this._broken, p.headshot]))}
              />`
            : html`<span class="head-shot big fallback" aria-hidden="true"
                >${initials(p.name)}</span
              >`
        }
        <div>
          <div class="pname-big">${p.name}</div>
          ${detail ? html`<div class="rsub">${detail}</div>` : nothing}
          ${games ? html`<div class="rsub">${games}</div>` : nothing}
        </div>
      </div>
      ${boxes}
      <div class="foot">
        ${
          any
            ? `Every figure from EuroLeague's player tables, ranked among the ${pool ?? "league's"} players they list. Ranks 1–3 in the team colour.`
            : "His season figures aren't available yet."
        }
      </div>`;
  }

  /** The top five of each category, straight from the leaders table; your players highlighted. */
  private _statsLeaders(leaders: Attrs, me?: string) {
    return html`${LEADER_BOXES.map(([k, title]) => {
      const rows: Attrs[] = (leaders[k] ?? []).slice(0, 5);
      return rows.length
        ? html`<div class="sbox" role="group" aria-label=${title}>
            <div class="sbox-h row">
              <span class="t">${title}</span><span class="r dim">per game</span>
            </div>
            ${rows.map(
              (r) =>
                html`<div class="lrow ${r.team === me ? "me" : ""}">
                  <span class="lr">${r.rank}</span
                  ><span class="lteam">${clubCode(r.team)}</span
                  ><span class="lname">${r.name}</span
                  ><span class="lv">${Number(r.value).toFixed(1)}</span>
                </div>`,
            )}
          </div>`
        : nothing;
    })}
    <div class="foot">EuroLeague's league leaders table.</div>`;
  }

  /** The squad, best first, with each player's league-leader ranks under the name. */
  private _statsRoster(roster: Attrs, ranks: Attrs[]) {
    const players: Attrs[] = roster.players;
    const key = this._rosterSort;
    const sorted = [...players].sort(
      (x, y) => (y.stats?.[key] ?? -Infinity) - (x.stats?.[key] ?? -Infinity),
    );
    const shown = this._rosterAll ? sorted : sorted.slice(0, ROSTER_VISIBLE);
    const badges = (name: string) =>
      ranks
        .filter((r) => r.name === name)
        .sort((x, y) => x.rank - y.rank)
        .slice(0, 2)
        .map(
          (r) =>
            `${STAT_LABELS[r.category] ?? titleCase(r.category)} ${r.rank}${ordinalSuffix(r.rank)}`,
        )
        .join(" · ");
    const v = (n: number | null | undefined, bold = false) =>
      html`<span class="rv ${bold ? "b" : ""} ${n == null ? "none" : ""}"
        >${n == null ? "–" : n.toFixed(1)}</span
      >`;
    const row = (p: Attrs) => {
      const st: Attrs = p.stats ?? {};
      const detail = [
        p.number != null ? `#${p.number}` : null,
        p.position ? String(p.position)[0] : null,
        p.country,
        p.height ? `${p.height} cm` : null,
      ]
        .filter(Boolean)
        .join(" · ");
      const games = [
        st.games ? `${st.games} GP · ${st.minutes ?? "–"} min` : "–",
        p.joined ? `joined ${this._fmtShort(p.joined)}` : null,
      ]
        .filter(Boolean)
        .join(" · ");
      const badge = badges(p.name);
      const open = () => (this._player = p.code);
      return html`<div
        class="rrow tap"
        role="button"
        tabindex="0"
        aria-label=${`${p.name}, ${ROSTER_COLUMNS.filter(([k]) => typeof st[k] === "number")
          .map(([k]) => `${Number(st[k]).toFixed(1)} ${ROSTER_WORDS[k]}`)
          .join(", ")}. Open his page`}
        @click=${open}
        @keydown=${(e: KeyboardEvent) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open())}
      >
        ${
          safeImage(p.headshot) && !this._broken.has(p.headshot)
            ? html`<img
                class="head-shot"
                src=${p.headshot}
                alt=""
                loading="lazy"
                referrerpolicy="no-referrer"
                @error=${() => (this._broken = new Set([...this._broken, p.headshot]))}
              />`
            : html`<span class="head-shot fallback" aria-hidden="true"
                >${initials(p.name)}</span
              >`
        }
        <div class="rwho">
          <div class="rname">
            <span>${p.name}</span>${
              p.followed
                ? html`<span class="star" role="img" aria-label="Followed"
                    >★</span
                  >`
                : nothing
            }${p.joined ? html`<span class="new">NEW</span>` : nothing}
          </div>
          <div class="rsub">${detail}</div>
          <div class="rsub">${games}</div>
          ${badge ? html`<div class="rbadge">${badge}</div>` : nothing}
        </div>
        ${ROSTER_COLUMNS.map(([k]) => v(st[k], k === key))}
      </div>`;
    };
    const staff = [
      roster.head_coach ? ["Head coach", roster.head_coach] : null,
      roster.assistants?.length
        ? ["Assistants", roster.assistants.join(", ")]
        : null,
    ].filter(Boolean) as [string, string][];
    return html`<div class="roster">
        <div class="rrow rhead">
          <span></span><span></span>
          ${ROSTER_COLUMNS.map(
            ([k, label]) =>
              html`<button
                class=${k === key ? "on" : ""}
                aria-pressed=${k === key ? "true" : "false"}
                aria-label=${`Sort by ${ROSTER_WORDS[k]}`}
                @click=${() => (this._rosterSort = k)}
              >
                ${label}${k === key ? " ▾" : ""}
              </button>`,
          )}
        </div>
        ${shown.map(row)}
        ${
          players.length > ROSTER_VISIBLE
            ? html`<button
                class="rmore"
                @click=${() => (this._rosterAll = !this._rosterAll)}
              >
                ${this._rosterAll ? "Show fewer" : `Show all ${players.length} players`}
              </button>`
            : nothing
        }
      </div>
      ${
        staff.length
          ? html`<div>
              <div class="section-title">Coaching staff</div>
              <div class="officials staff">
                ${staff.map(([k, name]) => html`<span class="k">${k}</span><span>${name}</span>`)}
              </div>
            </div>`
          : nothing
      }`;
  }

  private _statsPlayers(at: Attrs) {
    const ranks: Attrs[] = at.team_leader_ranks ?? [];
    if (at.roster?.players?.length) {
      const page = this._player
        ? at.roster.players.find((p: Attrs) => p.code === this._player)
        : undefined;
      if (page) return this._statsPlayer(page, at.roster.pool);
      const leaders: Attrs = at.league_leaders ?? {};
      const hasLeaders = LEADER_BOXES.some(([k]) => leaders[k]?.length);
      const view = hasLeaders ? this._playersView : "roster";
      return html`${
        hasLeaders
          ? html`<div class="seg" role="tablist" aria-label="Players">
              ${(
                [
                  ["roster", "Roster"],
                  ["leaders", "League leaders"],
                ] as const
              ).map(
                ([k, label]) =>
                  html`<button
                    role="tab"
                    aria-selected=${view === k ? "true" : "false"}
                    @click=${() => (this._playersView = k)}
                  >
                    ${label}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${view === "leaders" ? this._statsLeaders(leaders, at.team_abbr) : this._statsRoster(at.roster, ranks)}`;
    }
    const league: Attrs = at.league_leaders ?? {};
    const parts: TemplateResult[] = [];
    if (ranks.length) {
      parts.push(
        html`<div>
          <div class="section-title">Your players in the league leaders</div>
          <div class="leaders">
            ${ranks.slice(0, 6).map((r) => {
              const top = league[r.category]?.[0];
              const sub =
                r.rank === 1 || !top
                  ? "League leader"
                  : `Leader: ${top.name} (${clubCode(top.team)}) ${top.value}`;
              return html`<div class="leader">
                ${
                  safeImage(r.image) && !this._broken.has(r.image)
                    ? html`<img
                        class="head-shot"
                        src=${r.image}
                        alt=""
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error=${() => (this._broken = new Set([...this._broken, r.image]))}
                      />`
                    : html`<span class="head-shot fallback" aria-hidden="true"
                        >${initials(r.name)}</span
                      >`
                }
                <span class="who"
                  ><b>${r.name}</b
                  ><span
                    >${STAT_LABELS[r.category] ?? titleCase(r.category)} ·
                    ${sub}</span
                  ></span
                >
                <span class="num"
                  ><b>${r.value}</b
                  ><span class="rank ${r.rank <= 3 ? "top" : ""}"
                    >${r.rank}${ordinalSuffix(r.rank)}</span
                  ></span
                >
              </div>`;
            })}
          </div>
        </div>`,
      );
    }
    return parts.length
      ? parts
      : html`<div class="empty-state">
          None of your players are in the league leaders yet.
        </div>`;
  }

  /** Record, streak, recent and home/away form, and every game's margin. */
  private _statsForm(at: Attrs, table: Attrs[] = []) {
    const form: Attrs[] = at.form ?? [];
    if (!form.length)
      return html`<div class="empty-state">No games played yet.</div>`;
    const parts: TemplateResult[] = [];
    const record = (games: Attrs[]) =>
      `${games.filter((g) => g.margin > 0).length}-${games.filter((g) => g.margin < 0).length}`;
    const last = form.at(-1)!;
    let streak = 0;
    for (const g of [...form].reverse()) {
      if (g.margin > 0 !== last.margin > 0) break;
      streak += 1;
    }
    const cell = (k: string, v: string) =>
      html`<div class="fs">
        <div class="k">${k}</div>
        <div class="v">${v}</div>
      </div>`;
    // Each part in a box, like the Team tab's.
    parts.push(
      html`<div class="sbox" role="group" aria-label="Form">
        <div class="sbox-h row"><span class="t">Form</span></div>
        <div class="fstrip">
          ${cell("Streak", `${last.margin > 0 ? "W" : "L"}${streak}`)}
          ${cell("Last 5", record(form.slice(-5)))}
          ${cell("Last 10", record(form.slice(-10)))}
          ${cell("Home", record(form.filter((g) => g.homeaway === "home")))}
          ${cell("Away", record(form.filter((g) => g.homeaway !== "home")))}
        </div>
      </div>`,
    );
    if (form.length) {
      // Ten games fill the width; earlier ones scroll in from the left.
      const shown = Math.min(form.length, FORM_VISIBLE);
      const bw = 400 / shown;
      const W = bw * form.length;
      const earlier = form.length - shown;
      // Room above for the biggest win, below for the biggest loss (labels included).
      const up = Math.max(5, ...form.map((g) => g.margin));
      const down = Math.max(5, ...form.map((g) => -g.margin));
      const k = 110 / (up + down);
      const mid = 16 + up * k;
      const H = mid + down * k + 16;
      const avg = form.reduce((s, g) => s + g.margin, 0) / form.length;
      parts.push(
        html`<div class="sbox" role="group" aria-label="Point margin">
          <div class="sbox-h row">
            <span class="t">Point margin</span>
            <span class="r"
              >Avg <b>${signed(Math.round(avg * 10) / 10)}</b></span
            >
          </div>
          <div
            class="fscroll ${earlier ? "more" : ""}"
            @scroll=${this._onFormScroll}
          >
            <svg
              class="chart"
              viewBox="0 0 ${W.toFixed(1)} ${H + 14}"
              style=${`width:${((form.length / shown) * 100).toFixed(2)}%`}
              role="img"
              aria-label=${`Point margin in ${form.length} games: ${form.filter((g) => g.margin > 0).length} wins, ${form.filter((g) => g.margin < 0).length} losses`}
            >
              <line class="zero" x1="0" y1=${mid} x2=${W} y2=${mid}></line>
              ${form.map((g, i) => {
                const away = g.homeaway !== "home";
                // Away games are outlined: a little taller at the least, so a +2 still shows its outline.
                const h = Math.max(away ? 5 : 1.5, Math.abs(g.margin) * k);
                const x = i * bw + bw * 0.15 + (away ? 1 : 0);
                const w = bw * 0.7 - (away ? 2 : 0);
                const top = g.margin > 0 ? mid - h : mid;
                const cx = x + w / 2;
                return svg`<rect class="${g.margin > 0 ? "win" : "loss"} ${away ? "away" : ""}" x=${x.toFixed(1)} y=${top.toFixed(1)} width=${w.toFixed(1)} height=${h.toFixed(1)} rx="2"><title>${`R${g.round} ${g.homeaway === "home" ? "vs" : "@"} ${clubCode(g.opponent_abbr)} ${g.team_score}-${g.opponent_score}`}</title></rect>
              <text class="val" x=${cx.toFixed(1)} y=${(g.margin > 0 ? top - 4 : top + h + 11).toFixed(1)} text-anchor="middle">${signed(g.margin)}</text>
              <text class="axis" x=${cx.toFixed(1)} y=${H + 12} text-anchor="middle">${clubCode(g.opponent_abbr)}</text>`;
              })}
            </svg>
          </div>
          <div
            class="legend"
            style="margin-top:4px;justify-content:space-between"
          >
            <span style="display:flex;gap:14px">
              <span><i class="home-key"></i>Home</span>
              <span><i class="away-key"></i>Away</span>
            </span>
            ${earlier ? html`<span class="earlier">‹ ${earlier} earlier · swipe</span>` : nothing}
          </div>
        </div>`,
      );
    }
    const position = this._positionChart(at.position_history ?? [], table, at.team_abbr);
    if (position) parts.push(position);
    return parts;
  }

  /**
   * Where the team stood after each round, from the API's table for that round:
   * 1st at the top, with the playoff and play-in lines dashed across.
   */
  private _positionChart(history: Attrs[], table: Attrs[], me?: string) {
    const points = history.filter((h) => typeof h.position === "number");
    if (points.length < 2) return null;
    // In a grouped competition the places count within the team's group.
    const group = table.find((r) => r.code === me)?.group;
    const rows = group ? table.filter((r) => r.group === group) : table;
    const teams = Math.max(rows.length, ...points.map((h) => h.position), 2);
    const playoffs = rows.filter((r) => r.zone === "playoffs").length;
    const playIn = playoffs + rows.filter((r) => r.zone === "play_in").length;
    const first = points[0].round;
    const last = points.at(-1)!.round;
    const W = 400;
    const H = 150;
    const left = 26;
    const right = 34;
    const top = 10;
    const bottom = 22;
    const x = (rnd: number) =>
      left + (last === first ? 0 : ((rnd - first) / (last - first)) * (W - left - right));
    const y = (pos: number) => top + ((pos - 1) / (teams - 1)) * (H - top - bottom);
    // A dashed line under the last playoff (or play-in) place, labelled with that place.
    const line = (spots: number) =>
      spots > 0 && spots < teams
        ? svg`<line class="grid" x1=${left} x2=${W - right} y1=${y(spots + 0.5).toFixed(1)} y2=${y(spots + 0.5).toFixed(1)}></line>
          <text class="axis" x=${left - 8} y=${(y(spots) + 4).toFixed(1)} text-anchor="end">${spots}</text>`
        : nothing;
    const now = points.at(-1)!;
    const best = Math.min(...points.map((h) => h.position));
    const path = points
      .map((h, i) => `${i ? "L" : "M"}${x(h.round).toFixed(1)} ${y(h.position).toFixed(1)}`)
      .join(" ");
    return html`<div class="sbox" role="group" aria-label="Position by round">
      <div class="sbox-h row">
        <span class="t">Position by round</span>
        <span class="r"
          ><b>${now.position}${ordinalSuffix(now.position)}</b> after round
          ${now.round}</span
        >
      </div>
      <svg
        class="chart pos"
        viewBox="0 0 ${W} ${H}"
        role="img"
        aria-label=${`Position by round: ${points.map((h) => `round ${h.round} ${h.position}${ordinalSuffix(h.position)}`).join(", ")}`}
      >
        ${line(playoffs)} ${line(playIn)}
        <text class="axis" x=${left - 8} y=${y(1) + 4} text-anchor="end">1</text>
        <text class="axis" x=${left - 8} y=${y(teams) + 4} text-anchor="end">
          ${teams}
        </text>
        <path class="flow" d=${path}></path>
        ${points.map(
          (h) =>
            svg`<circle class="dot" cx=${x(h.round).toFixed(1)} cy=${y(h.position).toFixed(1)} r="3"><title>${`Round ${h.round}: ${h.position}${ordinalSuffix(h.position)}${h.wins != null ? ` (${h.wins}-${h.losses})` : ""}`}</title></circle>`,
        )}
        <text class="label" x=${x(now.round) + 8} y=${y(now.position) + 4}>
          ${now.position}${ordinalSuffix(now.position)}
        </text>
        <text class="axis" x=${x(first)} y=${H - 4} text-anchor="middle">
          R${first}
        </text>
        <text class="axis" x=${x(last)} y=${H - 4} text-anchor="middle">
          R${last}
        </text>
      </svg>
      <div class="foot" style="margin-top:4px">
        From EuroLeague's table after each round${
          playoffs ? "; dashed: the playoff and play-in lines" : ""
        }. Best: ${best}${ordinalSuffix(best)}.
      </div>
    </div>`;
  }

  private _statsShots(at: Attrs) {
    const z: Attrs | null = at.shot_zones ?? null;
    if (!z?.zones)
      return html`<div class="empty-state">
        Shot locations aren't available yet.
      </div>`;
    const pps = (k: string) => z.zones[k]?.points_per_shot ?? 0;
    // Darker = more points per shot (0.8 .. 1.65 covers EuroLeague zones).
    const shade = (k: string) =>
      (0.15 + 0.75 * Math.max(0, Math.min(1, (pps(k) - 0.8) / 0.85))).toFixed(
        2,
      );
    const pct = (k: string) =>
      z.zones[k]?.pct == null ? "–" : `${Math.round(z.zones[k].pct)}%`;
    const tag = (x: number, y: number, k: string, label: string) => svg`<g>
        <rect class="tag" x=${x - 120} y=${y - 58} width="240" height="96" rx="18"></rect>
        <text class="tag-v" x=${x} y=${y - 12} text-anchor="middle">${pct(k)}</text>
        <text class="tag-k" x=${x} y=${y + 26} text-anchor="middle">${z.zones[k]?.made ?? 0}/${z.zones[k]?.attempts ?? 0} · ${label}</text>
      </g>`;
    const arc =
      "M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157 Z";
    const label = ZONES.map(([k, l]) => `${l} ${pct(k)}`).join(", ");
    return html`<div>
        <div class="head" style="margin-bottom:6px">
          <span class="section-title" style="margin:0"
            >Season shooting by zone</span
          >
          <span style="font-size:13px"
            >${z.made}/${z.attempts} FG · ${z.pct}%</span
          >
        </div>
        <svg
          class="court zones"
          viewBox="-760 -170 1520 1150"
          role="img"
          aria-label=${`Season shooting by zone: ${label}`}
        >
          <defs>
            <clipPath id="elt-court">
              <rect x="-750" y="-157" width="1500" height="1130"></rect>
            </clipPath>
          </defs>
          <g clip-path="url(#elt-court)">
            <rect
              class="z"
              x="-750"
              y="-157"
              width="1500"
              height="1130"
              style=${`fill-opacity:${shade("above_break_three")}`}
            ></rect>
            <path class="bg" d=${arc}></path>
            <path
              class="z"
              d=${arc}
              style=${`fill-opacity:${shade("mid_range")}`}
            ></path>
            <rect class="bg" x="-750" y="-157" width="90" height="298.5"></rect>
            <rect class="bg" x="660" y="-157" width="90" height="298.5"></rect>
            <rect
              class="z"
              x="-750"
              y="-157"
              width="90"
              height="298.5"
              style=${`fill-opacity:${shade("corner_three")}`}
            ></rect>
            <rect
              class="z"
              x="660"
              y="-157"
              width="90"
              height="298.5"
              style=${`fill-opacity:${shade("corner_three")}`}
            ></rect>
            <rect class="bg" x="-245" y="-157" width="490" height="580"></rect>
            <rect
              class="z"
              x="-245"
              y="-157"
              width="490"
              height="580"
              style=${`fill-opacity:${shade("paint")}`}
            ></rect>
            <circle class="bg" cx="0" cy="0" r="125"></circle>
            <circle
              class="z"
              cx="0"
              cy="0"
              r="125"
              style=${`fill-opacity:${shade("rim")}`}
            ></circle>
            <g class="zone-lines">
              <rect x="-245" y="-157" width="490" height="580"></rect>
              <path
                d="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157"
              ></path>
              <circle cx="0" cy="0" r="125"></circle>
              <circle cx="0" cy="423" r="180"></circle>
              <line x1="-90" y1="-37" x2="90" y2="-37"></line>
              <circle cx="0" cy="0" r="23"></circle>
            </g>
          </g>
          ${tag(0, 60, "rim", "rim")} ${tag(0, 330, "paint", "paint")}
          ${tag(-450, 330, "mid_range", "mid")}
          ${tag(0, 820, "above_break_three", "above break")}
        </svg>
        <div class="shot-legend">
          <span>Darker = more points per shot</span>
          <span class="sum"
            >Corners:
            ${z.zones.corner_three?.made ?? 0}/${z.zones.corner_three?.attempts ?? 0}
            · ${pct("corner_three")}</span
          >
        </div>
      </div>
      <div class="zone-table">
        <span></span><span class="h">Zone</span><span class="h r">FG</span
        ><span class="h r">%</span><span class="h r">Pts/shot</span>
        ${ZONES.map(
          ([k, l]) =>
            html`<span class="sw" style=${`opacity:${shade(k)}`}></span
              ><span>${l}</span
              ><span class="r dim"
                >${z.zones[k]?.made ?? 0}/${z.zones[k]?.attempts ?? 0}</span
              ><b class="r"
                >${z.zones[k]?.pct == null ? "–" : `${z.zones[k].pct.toFixed(1)}%`}</b
              ><span class="r dim"
                >${z.zones[k]?.points_per_shot?.toFixed(2) ?? "–"}</span
              >`,
        )}
      </div>`;
  }

  // ---------------------------------------------------------------- round

  private _renderRound(a: Attrs) {
    const st = this._state(this._standingsId())?.attributes ?? {};
    const board: Attrs = st.scoreboard ?? {};
    const rounds: Attrs[] = board.rounds ?? [];
    if (!rounds.length)
      return html`<div class="empty-state">
        The round's games aren't available yet.
      </div>`;
    const me = a.team_abbr ?? st.team_abbr;
    // Opens on the team's round (the integration's choice), whatever the window.
    const fallback =
      rounds.find((r) => r.round === a.round) ??
      rounds.find((r) => r.round === board.current) ??
      rounds[Math.floor(rounds.length / 2)];
    const current = rounds.find((r) => r.round === this._round) ?? fallback;
    const i = rounds.indexOf(current);
    const played = current.games.filter((g: Attrs) => g.played).length;
    const status =
      played === current.games.length
        ? "results"
        : played
          ? "in progress"
          : "fixtures";
    const crest = (code: string) => {
      const url = board.crests?.[code];
      return safeImage(url) && !this._broken.has(url)
        ? html`<img
            class="mini-crest"
            src=${url}
            alt=""
            loading="lazy"
            referrerpolicy="no-referrer"
            @error=${() => (this._broken = new Set([...this._broken, url]))}
          />`
        : html`<span class="mini-crest fallback" aria-hidden="true"></span>`;
    };
    const side = (code: string, score: number | null, win: boolean, g: Attrs) =>
      html`<div
        class="side ${g.played && !win ? "dim" : ""} ${g.played && win ? "w" : ""}"
      >
        ${crest(code)}<span class="c">${clubCode(code)}</span
        ><span class="s">${g.played ? score : ""}</span>
      </div>`;
    const arrow = (dir: -1 | 1) => {
      const target = rounds[i + dir];
      return html`<button
        class="nav"
        aria-label=${dir < 0 ? "Previous round" : "Next round"}
        ?disabled=${!target}
        @click=${() => target && (this._round = target.round)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d=${dir < 0 ? "M10 3 L5 8 L10 13" : "M6 3 L11 8 L6 13"}></path>
        </svg>
      </button>`;
    };
    return html`
      <div class="head">
        <div class="round-nav">
          ${arrow(-1)}<span class="round-title">Round ${current.round} · ${status}</span>${arrow(1)}
        </div>
        <span class="pill"
          >${this._fmtRange(current.games.map((g: Attrs) => g.date).filter(Boolean))}</span
        >
      </div>
      ${current === fallback
        ? nothing
        : html`<button class="round-back" @click=${() => (this._round = null)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 4 L2 8 L6 12 M2 8 H11 A3 3 0 0 1 14 11 V13"></path></svg
            >Back to round ${fallback.round}
          </button>`}
      ${this._roundDays(current.games).map(
        ([day, games]) =>
          html`${day ? html`<div class="round-day">${day}</div>` : nothing}
            <div class="board">
              ${games.map((g: Attrs) => {
                const mine = g.home === me || g.away === me;
                // Your game while it's live: its score and clock from the game sensor.
                const liveMine =
                  mine &&
                  g.game_code === a.game_code &&
                  this._state(this._entity)?.state === "IN";
                const live = !liveMine && !g.played ? g.live : undefined;
                const shown = live
                  ? { ...g, played: true, home_score: live.home_score, away_score: live.away_score }
                  : liveMine
                  ? {
                      ...g,
                      played: true,
                      home_score:
                        g.home === me ? a.team_score : a.opponent_score,
                      away_score:
                        g.home === me ? a.opponent_score : a.team_score,
                    }
                  : g;
                const hw = (shown.home_score ?? 0) > (shown.away_score ?? 0);
                const started = g.date && Date.parse(g.date) <= Date.now();
                const t = g.played
                  ? nothing
                  : liveMine
                    ? html`<span class="t live">${this._clockEl(a, "", "Live")}</span>`
                    : live
                      ? live.final
                        ? html`<span class="t">${live.clock ?? "Final"}</span>`
                        : html`<span class="t live">${live.clock ?? "Live"}</span>`
                      : started
                      ? html`<span class="t live">Live</span>`
                      : g.date
                        ? html`<span class="t">${this._fmtTime(g.date)}</span>`
                        : nothing;
                return html`<div class="bgame timed ${mine ? "me" : ""}">
                  ${side(g.home, shown.home_score, hw, shown)}
                  ${side(g.away, shown.away_score, !hw, shown)} ${t}
                </div>`;
              })}
            </div>`,
      )}
      ${
        current.top_pir
          ? html`<div class="officials round-top">
              <span class="k">Top PIR</span
              ><span
                >${playerLine(current.top_pir, true)}${
                  current.top_pir.complete
                    ? nothing
                    : html`<span class="so-far">
                        · so far, ${current.top_pir.games} of
                        ${current.games.length} games</span
                      >`
                }</span
              >
            </div>`
          : nothing
      }
    `;
  }

  private _renderShots(a: Attrs) {
    const shots: number[][] = a.shots?.team ?? [];
    if (!shots.length) return nothing;
    const made = shots.filter((s) => s[2]).length;
    const two = shots.filter((s) => s[3] === 2);
    const three = shots.filter((s) => s[3] === 3);
    const sum = (xs: number[][]) =>
      `${xs.filter((s) => s[2]).length}/${xs.length}`;
    const label = `${a.team_name} shot chart vs ${a.opponent_name}: ${made} of ${shots.length} field goals, ${sum(two)} twos, ${sum(three)} threes`;
    return html`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0"
          >Shot chart · ${a.team_homeaway === "away" ? "@" : "vs"}
          ${clubCode(a.opponent_abbr)}</span
        >
        <span style="font-size:13px">${made}/${shots.length} FG</span>
      </div>
      <svg
        class="court"
        viewBox="-760 -170 1520 1420"
        role="img"
        aria-label=${label}
      >
        <g class="lines">
          <rect x="-750" y="-157" width="1500" height="1400"></rect>
          <rect x="-245" y="-157" width="490" height="580"></rect>
          <circle cx="0" cy="423" r="180"></circle>
          <path
            d="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157"
          ></path>
          <line x1="-90" y1="-37" x2="90" y2="-37"></line>
          <circle cx="0" cy="0" r="23"></circle>
          <path d="M -180 1243 A 180 180 0 0 1 180 1243"></path>
        </g>
        ${shots.map(([x, y, m]) =>
          m
            ? svg`<circle class="made" cx=${x} cy=${y} r="26"></circle>`
            : svg`<circle class="miss" cx=${x} cy=${y} r="22"></circle>`,
        )}
      </svg>
      <div class="shot-legend">
        <span><span class="m"></span>Made</span
        ><span><span class="x"></span>Missed</span>
        <span class="sum">2P ${sum(two)} · 3P ${sum(three)}</span>
      </div>
    </div>`;
  }
}

if (!customElements.get("euroleague-tracker-card")) {
  customElements.define("euroleague-tracker-card", EuroLeagueTrackerCard);
}

/** One row for sections dashboards: next game, live score or result. Tap for details. */
export class EuroLeagueTrackerCompactCard extends EuroLeagueTrackerCard {
  setConfig(config: CardConfig): void {
    super.setConfig({ ...config, view: "compact" });
  }

  getCardSize(): number {
    return this._config ? Math.max(1, this._teams().length) : 1;
  }

  getGridOptions(): Record<string, number | string> {
    const rows = this._config ? Math.max(1, this._teams().length) : 1;
    return { columns: 12, min_columns: 6, rows, min_rows: rows };
  }

  static getConfigElement(): HTMLElement {
    const el = document.createElement("euroleague-tracker-card-editor") as any;
    el.compact = true;
    return el;
  }

  static formSchema(hass?: any, config: Partial<CardConfig> = {}) {
    const full = EuroLeagueTrackerCard.formSchema(hass, config);
    const keep = new Set([
      "entity",
      "second_entity",
      "third_entity",
      "theme",
      "team_color",
    ]);
    const flat: any[] = [];
    const walk = (items: any[]) =>
      items.forEach((i) =>
        i.schema ? walk(i.schema) : keep.has(i.name) && flat.push(i),
      );
    walk(full.schema);
    return { schema: flat, computeLabel: full.computeLabel };
  }

  static getStubConfig(hass: any) {
    const { entity, theme } = EuroLeagueTrackerCard.getStubConfig(hass);
    return { entity, theme };
  }
}

/** The visual editor: Home Assistant's own form, with team pickers built from your teams. */
export class EuroLeagueTrackerCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  hass: any;
  compact = false;
  protected _config?: CardConfig;

  setConfig(config: CardConfig): void {
    this._config = config;
  }

  connectedCallback(): void {
    super.connectedCallback();
    // ha-form is loaded lazily by Home Assistant; opening a built-in card's
    // editor once makes sure it is defined before ours renders.
    if (!customElements.get("ha-form")) {
      (window as any)
        .loadCardHelpers?.()
        .then((h: any) => h.createCardElement({ type: "entities", entities: [] }))
        .then((c: any) => c?.constructor?.getConfigElement?.())
        .then(() => this.requestUpdate())
        .catch(() => undefined);
    }
  }

  protected render() {
    if (!this.hass || !this._config) return nothing;
    const Card = this.compact ? EuroLeagueTrackerCompactCard : EuroLeagueTrackerCard;
    const form = Card.formSchema(this.hass, this._config);
    return html`<ha-form
      .hass=${this.hass}
      .data=${{
        // Show the defaults as set; the compact card only has a theme of them.
        ...(this.compact ? { theme: CARD_DEFAULTS.theme } : CARD_DEFAULTS),
        ...this._config,
      }}
      .schema=${form.schema}
      .computeLabel=${form.computeLabel}
      @value-changed=${this._changed}
    ></ha-form>`;
  }

  private _changed(ev: CustomEvent): void {
    ev.stopPropagation();
    const config: Record<string, any> = { ...ev.detail.value };
    const states = this.hass?.states ?? {};
    const main = states[config.entity];
    for (const key of ["second_entity", "third_entity"]) {
      const st = states[config[key]];
      // Not set, the main team again, or (after the main team changed) the other competition.
      if (
        !config[key] ||
        config[key] === config.entity ||
        (main && st && leagueOf(st) !== leagueOf(main))
      ) {
        delete config[key];
      }
    }
    if (config.third_entity && config.third_entity === config.second_entity) {
      delete config.third_entity;
    }
    for (const key of ["standings_entity", "stats_entity", "team_color"]) {
      if (!config[key]) delete config[key];
    }
    this._config = config as CardConfig;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config },
        bubbles: true,
        composed: true,
      }),
    );
  }
}

if (!customElements.get("euroleague-tracker-card-editor")) {
  customElements.define("euroleague-tracker-card-editor", EuroLeagueTrackerCardEditor);
}

if (!customElements.get("euroleague-tracker-compact-card")) {
  customElements.define(
    "euroleague-tracker-compact-card",
    EuroLeagueTrackerCompactCard,
  );
}

(window as any).customCards = (window as any).customCards || [];
if (
  !(window as any).customCards.some(
    (c: any) => c.type === "euroleague-tracker-card",
  )
) {
  (window as any).customCards.push({
    type: "euroleague-tracker-card",
    name: "EuroLeague Tracker",
    description:
      "Live score, next game, standings and stats for your EuroLeague or EuroCup team.",
    preview: true,
    documentationURL: "https://github.com/Big-Edge2297/ha-euroleague-tracker",
  });
}
if (
  !(window as any).customCards.some(
    (c: any) => c.type === "euroleague-tracker-compact-card",
  )
) {
  (window as any).customCards.push({
    type: "euroleague-tracker-compact-card",
    name: "EuroLeague Tracker (compact)",
    description:
      "Next game, live score or result on one line. Tap for the details.",
    preview: true,
    documentationURL: "https://github.com/Big-Edge2297/ha-euroleague-tracker",
  });
}

console.info(
  `%c EUROLEAGUE-TRACKER-CARD %c ${CARD_VERSION} `,
  "background:#C62828;color:#fff",
  "",
);
