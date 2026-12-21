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
 */
export class LiveClock extends LitElement {
  static properties = {
    clock: { attribute: false },
    running: { attribute: false },
    readAt: { attribute: false },
    prefix: { attribute: false },
    fallback: { attribute: false },
  };

  clock?: string | null;
  running = false;
  /** The integration's clock_at: a new value means a new reading. */
  readAt?: string | null;
  prefix = "";
  fallback = "";

  private _key = "";
  private _received = 0;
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
    if (!clock || !this.running) return [clock, false];
    const m = CLOCK.exec(clock);
    if (!m) return [clock, false];
    const elapsed = Math.max(0, Math.floor((Date.now() - this._received) / 1000));
    const counted = Math.min(elapsed, LIVE_EXTRAPOLATE);
    const left = Math.max(0, Number(m[2]) * 60 + Number(m[3]) - counted);
    const mm = String(Math.floor(left / 60)).padStart(m[2].length, "0");
    return [`${m[1]}${mm}:${String(left % 60).padStart(2, "0")}`, left > 0 && elapsed < LIVE_EXTRAPOLATE];
  }

  protected render() {
    const [clock] = this.shown();
    return clock ? `${this.prefix}${clock}` : this.fallback;
  }

  protected updated(): void {
    clearTimeout(this._timer);
    if (this.shown()[1] && this.isConnected) {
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
