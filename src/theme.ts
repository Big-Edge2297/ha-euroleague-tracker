// Card themes: auto (follows the HA theme), dark, light and team colours.

export type ThemeName = "auto" | "dark" | "light" | "team";

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG relative luminance, 0 (black) .. 1 (white). */
export function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.2;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Text colour with the best contrast on the given background. */
export function readableOn(hex: string): string {
  const l = luminance(hex);
  const whiteContrast = 1.05 / (l + 0.05);
  const blackContrast = (l + 0.05) / 0.0625; // #111111
  return whiteContrast >= blackContrast ? "#FFFFFF" : "#111111";
}

function rgba(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex) ?? [128, 128, 128];
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

/** Solid blend of two colours (amount of b, 0..1). */
function mix(a: string, b: string, amount: number): string {
  const x = hexToRgb(a) ?? [128, 128, 128];
  const y = hexToRgb(b) ?? [128, 128, 128];
  const c = x.map((v, i) => Math.round(v + (y[i] - v) * amount));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * An accent that stays visible on the card background: a dark team colour
 * (black, deep navy) is lightened on a dark card, and a pale one (white,
 * yellow) darkened on a light card, step by step until it reaches 3:1, the
 * WCAG minimum for lines, dots and bold text. Colours that are nearly black
 * (or nearly white) go on to 4.5:1, since they would otherwise end up a dim
 * grey. The hue is kept.
 */
export function visibleAccent(
  accent: string,
  bgLuminance: number,
  minContrast = 3,
): string {
  if (!hexToRgb(accent)) return accent;
  const dark = bgLuminance < 0.5;
  const toward = dark ? "#FFFFFF" : "#000000";
  const l = luminance(accent);
  const target = Math.max(minContrast, (dark ? l < 0.05 : l > 0.7) ? 4.5 : 3);
  for (let step = 0; step <= 20; step++) {
    const c = step ? mix(accent, toward, step * 0.05) : accent;
    if (contrast(luminance(c), bgLuminance) >= target) return c.toUpperCase();
  }
  return toward;
}

// The HA default card backgrounds: #1C1C1C in dark mode, #FFFFFF in light.
const DARK_CARD = 0.012;
const LIGHT_CARD = 1;

export function themeVars(
  theme: ThemeName,
  teamColor: string,
  darkMode?: boolean,
): Record<string, string> {
  const base = {
    // Behind crests: many are dark grey or black and vanish on dark backgrounds.
    "--elt-crest-plate": "rgba(255, 255, 255, 0.92)",
    "--elt-win-bg": "#2E7D32",
    "--elt-win-fg": "#FFFFFF",
    // A step softer than the team accent; both keep white numbers readable (4.5:1+).
    "--elt-zone-playoffs": "#3F63A8",
    "--elt-zone-playin": "#93681C",
    "--elt-zone-fg": "#FFFFFF",
  };
  switch (theme) {
    case "dark": {
      const accent = visibleAccent(teamColor, DARK_CARD);
      return {
        ...base,
        "--elt-bg": "#1C1C1C",
        "--elt-fg": "#E8E8E8",
        "--elt-fg2": "#A8A8A8",
        "--elt-muted": "#6E6E6E",
        "--elt-surface": "#262626",
        "--elt-divider": "#333333",
        "--elt-loss-bg": "#424242",
        "--elt-loss-fg": "#E0E0E0",
        "--elt-bar-other": "#5A5A5A",
        "--elt-other": "#5B8DEF",
        "--elt-surface-solid": "#262626",
        "--elt-accent": accent,
        "--elt-accent-fg": readableOn(accent),
      };
    }
    case "light": {
      const accent = visibleAccent(teamColor, LIGHT_CARD);
      return {
        ...base,
        "--elt-crest-plate": "transparent",
        "--elt-bg": "#FFFFFF",
        "--elt-fg": "#1F1F1F",
        "--elt-fg2": "#5C5C5C",
        "--elt-muted": "#8A8A8A",
        "--elt-surface": "#F2F2F2",
        "--elt-divider": "#E3E3E3",
        "--elt-loss-bg": "#DDDDDD",
        "--elt-loss-fg": "#333333",
        "--elt-bar-other": "#C7C7C7",
        "--elt-other": "#2F6BD9",
        "--elt-surface-solid": "#F2F2F2",
        "--elt-accent": accent,
        "--elt-accent-fg": readableOn(accent),
      };
    }
    case "team": {
      const fg = readableOn(teamColor);
      return {
        ...base,
        "--elt-bg": teamColor,
        "--elt-fg": fg,
        "--elt-fg2": rgba(fg, 0.8),
        "--elt-muted": rgba(fg, 0.55),
        "--elt-surface": rgba(fg, 0.12),
        "--elt-divider": rgba(fg, 0.22),
        "--elt-loss-bg": rgba(fg, 0.22),
        "--elt-loss-fg": fg,
        "--elt-win-bg": fg,
        "--elt-win-fg": teamColor,
        "--elt-bar-other": rgba(fg, 0.3),
        // The other side: a shade darker (or lighter) than the card, not the text colour.
        "--elt-other": fg === "#FFFFFF" ? "rgba(0, 0, 0, 0.38)" : "rgba(255, 255, 255, 0.55)",
        "--elt-surface-solid": mix(teamColor, fg, 0.12),
        "--elt-accent": fg,
        "--elt-accent-fg": teamColor,
      };
    }
    default: {
      // auto: inherit from the active Home Assistant theme, and keep the
      // accent visible on it when HA says whether it is dark or light.
      const accent =
        darkMode === undefined
          ? teamColor
          : visibleAccent(teamColor, darkMode ? DARK_CARD : LIGHT_CARD);
      return {
        ...base,
        "--elt-bg": "var(--ha-card-background, var(--card-background-color, #fff))",
        "--elt-fg": "var(--primary-text-color, #212121)",
        "--elt-fg2": "var(--secondary-text-color, #727272)",
        "--elt-muted": "var(--disabled-text-color, #9e9e9e)",
        "--elt-surface": "color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent)",
        "--elt-divider": "var(--divider-color, rgba(0,0,0,.12))",
        "--elt-loss-bg": "color-mix(in srgb, var(--primary-text-color, #212121) 20%, transparent)",
        "--elt-loss-fg": "var(--primary-text-color, #212121)",
        "--elt-bar-other": "color-mix(in srgb, var(--primary-text-color, #212121) 30%, transparent)",
        "--elt-other": "var(--info-color, #2F6BD9)",
        "--elt-surface-solid":
          "color-mix(in srgb, var(--primary-text-color, #212121) 7%, var(--ha-card-background, var(--card-background-color, #fff)))",
        "--elt-accent": accent,
        "--elt-accent-fg": readableOn(accent),
      };
    }
  }
}

const HEX = /^#[0-9a-f]{3,8}$/i;

/** The colour if it is a plain hex colour, else undefined: nothing else goes into a style. */
export function safeColor(c: unknown): string | undefined {
  return typeof c === "string" && HEX.test(c) ? c : undefined;
}

const IMAGE_HOSTS = ["media-cdn.incrowdsports.com", "media-cdn.cortextech.io"];

/**
 * The URL if it is an https image on the EuroLeague image hosts (or the
 * integration's own crest view), else undefined, so the card never loads
 * images from anywhere else.
 */
export function safeImage(url: unknown): string | undefined {
  if (typeof url !== "string") return undefined;
  // Crests and headshots served by the integration through Home Assistant.
  if (/^\/api\/euroleague_tracker\/(crest\/[A-Z0-9]{2,5}|player\/[A-Z0-9]{1,12})$/.test(url)) return url;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && IMAGE_HOSTS.includes(u.hostname) ? url : undefined;
  } catch {
    return undefined;
  }
}

/** How a club is coloured on the card: text and lines, filled shapes, and the text on those. */
export interface ClubTones {
  text: string;
  fill: string;
  on: string;
}

/**
 * A club's tones. Text goes to 4.5:1 on the card; a filled shape only needs to
 * stand out from it (2:1), so a deep navy stays navy. On the team theme the card
 * is your club's colour: there your club is the accent and the other side the
 * theme's "other", as in the rest of the card.
 */
export function clubTones(theme: ThemeName, color: unknown, own: boolean, darkMode?: boolean): ClubTones {
  const c = safeColor(color);
  const text = clubAccent(theme, c, darkMode);
  if (!c || !text) {
    return own
      ? { text: "var(--elt-accent)", fill: "var(--elt-accent)", on: "var(--elt-accent-fg)" }
      : { text: "var(--elt-fg)", fill: "var(--elt-other)", on: "var(--elt-fg)" };
  }
  const dark = theme === "dark" || (theme === "auto" && darkMode !== false);
  const bg = dark ? DARK_CARD : LIGHT_CARD;
  const fill = vivid(c, bg, 2);
  return { text: vivid(c, bg, 4.5), fill, on: readableOn(fill) };
}

/** The colour, stronger until it stands out this much: its own hue first (navy to blue), white only after that. */
function vivid(color: string, bgLuminance: number, target: number): string {
  const enough = (c: string) => contrast(luminance(c), bgLuminance) >= target;
  if (enough(color)) return color;
  if (bgLuminance >= 0.5) {
    let c = color;
    for (let step = 1; step <= 20 && !enough(c); step++) c = mix(color, "#000000", step * 0.05);
    return c;
  }
  const rgb = hexToRgb(color) ?? [128, 128, 128];
  const most = Math.max(...rgb, 1);
  const bright = `#${rgb.map((v) => Math.round((v * 255) / most).toString(16).padStart(2, "0")).join("")}`;
  let c = color;
  for (let step = 1; step <= 20 && !enough(c); step++) c = mix(color, bright, step * 0.05);
  for (let step = 1; step <= 20 && !enough(c); step++) c = mix(bright, "#FFFFFF", step * 0.05);
  return c;
}

/**
 * Another club's colour for highlights on the card, kept visible like the
 * accent. On the team theme the card is the main club's colour, so other
 * clubs' colours would clash: there, none (the caller falls back to the text colour).
 * It colours small rank text on the card's grey panel, so it goes to 4.5:1.
 */
export function clubAccent(
  theme: ThemeName,
  color: string | undefined,
  darkMode?: boolean,
): string | undefined {
  if (!color || !safeColor(color) || theme === "team") return undefined;
  const text = (bg: number) => visibleAccent(color, bg, 4.5);
  if (theme === "dark") return text(DARK_CARD);
  if (theme === "light") return text(LIGHT_CARD);
  return darkMode === undefined ? color : text(darkMode ? DARK_CARD : LIGHT_CARD);
}
