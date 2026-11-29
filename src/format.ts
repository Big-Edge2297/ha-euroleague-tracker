// Small formatting helpers shared by the card (and tested on their own).

export function ordinalSuffix(n: number): string {
  if (n % 100 >= 11 && n % 100 <= 13) return "th";
  return ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
}

/** "E2026" -> "2026-27" */
export function seasonLabel(code?: string | null): string {
  const m = /^[A-Z](\d{4})$/.exec(code ?? "");
  if (!m) return code ?? "";
  const y = Number(m[1]);
  return `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
}

/** "SUNEL ARENA" -> "Sunel Arena"; mixed-case text is left alone. */
export function titleCase(s: string): string {
  if (s !== s.toUpperCase()) return s;
  // Capitalise the first letter of each word; \b isn't Unicode-aware (Ž, Ö…).
  return s.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu, (_, sep: string, c: string) => sep + c.toUpperCase());
}

/** 116 -> "+116", -20 -> "−20" (true minus sign), 0 -> "0". */
export function signed(d: unknown): string {
  if (typeof d !== "number") return "–";
  return d > 0 ? `+${d}` : `${d}`.replace("-", "−");
}

/** The calendar date ("2026-11-29") of a moment in a time zone. */
function dayNumber(d: Date, tz?: string): number {
  const [y, m, day] = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: tz,
  })
    .format(d)
    .split("-")
    .map(Number);
  return Date.UTC(y, m - 1, day) / 86_400_000;
}

/**
 * Time to tip-off: "in 20 minutes", "in 3 hours", "tomorrow", "in 5 days".
 * Days are calendar days in the given time zone, so the text stays the same
 * all day instead of flipping at the half-day mark. Same rules as the
 * integration's kickoff_in.
 */
export function kickoffIn(iso: string, now: Date, tz?: string): string {
  const start = new Date(iso);
  const secs = (start.getTime() - now.getTime()) / 1000;
  if (Number.isNaN(secs)) return "";
  if (secs < 0) return "";
  if (secs < 90) return "in a minute";
  if (secs < 3600) return `in ${Math.round(secs / 60)} minutes`;
  if (secs < 12 * 3600) {
    const h = Math.round(secs / 3600);
    return h === 1 ? "in an hour" : `in ${h} hours`;
  }
  const days = dayNumber(start, tz) - dayNumber(now, tz);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}
