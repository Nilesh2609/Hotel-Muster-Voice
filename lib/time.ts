// Display helpers: everything is shown in Berlin time via Intl, never by manual offsets.

import { copy } from "@/lib/copy";

const TIME_ZONE = "Europe/Berlin";

const dateParts = new Intl.DateTimeFormat(copy.locale, {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat("de-DE", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** UTC ms → "Friday, 14.11.2026" (weekday language follows copy.locale). */
export function formatDate(ms: number): string {
  const parts = Object.fromEntries(
    dateParts.formatToParts(ms).map((p) => [p.type, p.value]),
  );
  return `${parts.weekday}, ${parts.day}.${parts.month}.${parts.year}`;
}

/** "2026-11-14" (a calendar date, no time) → "Friday, 14.11.2026". */
export function formatIsoDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  // Noon UTC falls on the same calendar day in Berlin all year round.
  return formatDate(Date.UTC(y, m - 1, d, 12));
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
export function formatWhen(ms: number, now: number = Date.now()): string {
  return isSameBerlinDay(ms, now) ? formatTime(ms) : `${formatDate(ms)}, ${formatTime(ms)}`;
}

/** Milliseconds → "3m 12s" (or "45s" under a minute). */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}
