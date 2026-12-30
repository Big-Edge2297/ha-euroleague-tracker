import { LitElement, type PropertyValues } from "lit";

/** How long the clock counts down without fresh data (seconds). */
export const LIVE_EXTRAPOLATE = 30;

const CLOCK = /^(.*?)([0-9]{1,2}):([0-9]{2})$/;

/**
 * The live clock, counted down here between the integration's updates while it
 * is running. Its own one-second timer updates only this text, not the card.
 *
 * The time counted is the time since this browser received the reading, so a
 * phone whose clock is ahead of or behind Home Assistant's still counts right.
 * The count stops after LIVE_EXTRAPOLATE seconds without fresh data, so a
 * stopped clock never runs on for long.
 *
 * It never counts back up within a period: EuroLeague's clock often stays on the
 * last play for a while, so a repeated (or slightly older) reading holds the time
 * already shown until the readings catch up with it. `exact` turns that off when
 * the clock is known to be stopped (a timeout or review).
 */
export class LiveClock extends LitElement {
  static properties = {
    clock: { attribute: false },
    running: { attribute: false },
    readAt: { attribute: false },
    game: { attribute: false },
    exact: { attribute: false },
    prefix: { attribute: false },
    fallback: { attribute: false },
  };

  clock?: string | null;
  running = false;
  /** The integration's clock_at: a new value means a new reading. */
  readAt?: string | null;
  /** Which game this is, so another team's clock starts afresh. */
  game?: string;
  exact = false;
  prefix = "";
  fallback = "";

  private _key = "";
  private _received = 0;
  /** The period and seconds last shown. */
  private _last?: { game?: string; period: string; left: number };
  private _timer?: number;

  /** Plain text in the card's own DOM, so the card's styles apply. */
  protected createRenderRoot() {
    return this;
  }

  protected willUpdate(changed: PropertyValues): void {
    const key = `${this.readAt ?? ""}|${this.clock ?? ""}|${this.running}`;
    if (key !== this._key) {
      this._key = key;
      this._received = Date.now();
    }
    super.willUpdate(changed);
  }

  /** The clock to show now, and whether it should be looked at again in a second. */
  shown(): [string | undefined, boolean] {
    const clock = this.clock ?? undefined;
    const now = this._now();
    if (!clock || !now) return [clock, false];
    const { m, left, again } = now;
    const mm = String(Math.floor(left / 60)).padStart(m[2].length, "0");
    return [`${m[1]}${mm}:${String(left % 60).padStart(2, "0")}`, again];
  }

  private _now(): { m: RegExpExecArray; left: number; again: boolean } | undefined {
    const m = CLOCK.exec(this.clock ?? "");
    if (!m) return undefined;
    const read = Number(m[2]) * 60 + Number(m[3]);
    const elapsed = this.running ? Math.max(0, Math.floor((Date.now() - this._received) / 1000)) : 0;
    let left = Math.max(0, read - Math.min(elapsed, LIVE_EXTRAPOLATE));
    const last = this._last;
    // The count can be ahead by LIVE_EXTRAPOLATE at most: more than that is a real correction.
    if (
      !this.exact &&
      last &&
      last.game === this.game &&
      last.period === m[1] &&
      left > last.left &&
      left - last.left <= LIVE_EXTRAPOLATE
    ) {
      left = last.left;
    }
    return { m, left, again: this.running && left > 0 && elapsed < LIVE_EXTRAPOLATE };
  }

  protected render() {
    const [clock] = this.shown();
    return clock ? `${this.prefix}${clock}` : this.fallback;
  }

  protected updated(): void {
    clearTimeout(this._timer);
    const now = this._now();
    this._last = now && { game: this.game, period: now.m[1], left: now.left };
    if (now?.again && this.isConnected) {
      this._timer = window.setTimeout(() => this.requestUpdate(), 1000);
    }
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate(); // back on the page (a view switch): count on from where it should be
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._timer);
  }
}

if (!customElements.get("elt-live-clock")) customElements.define("elt-live-clock", LiveClock);
