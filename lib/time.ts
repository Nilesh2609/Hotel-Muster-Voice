// Display helpers: everything is shown in Berlin time via Intl, never by manual offsets.

const TIME_ZONE = "Europe/Berlin";

// One formatter per locale, created on first use (weekday names follow the UI language).
const datePartsByLocale = new Map<string, Intl.DateTimeFormat>();
function dateParts(locale: string) {
  let f = datePartsByLocale.get(locale);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, {
      timeZone: TIME_ZONE,
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    datePartsByLocale.set(locale, f);
  }
  return f;
}

const timeFormat = new Intl.DateTimeFormat("de-DE", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** UTC ms → "Friday, 14.11.2026" / "Freitag, 14.11.2026" (weekday in `locale`). */
export function formatDate(ms: number, locale: string): string {
  const parts = Object.fromEntries(
    dateParts(locale).formatToParts(ms).map((p) => [p.type, p.value]),
  );
  return `${parts.weekday}, ${parts.day}.${parts.month}.${parts.year}`;
}

/** "2026-11-14" (a calendar date, no time) → "Friday, 14.11.2026". */
export function formatIsoDate(isoDate: string, locale: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  // Noon UTC falls on the same calendar day in Berlin all year round.
  return formatDate(Date.UTC(y, m - 1, d, 12), locale);
}

/** UTC ms → "14:05". */
export function formatTime(ms: number): string {
  return timeFormat.format(ms);
}

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }); // "YYYY-MM-DD"

/** True if both instants fall on the same calendar day in Berlin. */
export function isSameBerlinDay(a: number, b: number): boolean {
  return dayKey.format(a) === dayKey.format(b);
}

/** UTC ms → "14:05" today, otherwise "Friday, 14.11.2026, 14:05". */
export function formatWhen(ms: number, locale: string, now: number = Date.now()): string {
  return isSameBerlinDay(ms, now) ? formatTime(ms) : `${formatDate(ms, locale)}, ${formatTime(ms)}`;
}

/** Milliseconds → "3m 12s" (or "45s" under a minute). */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}
