// Server-side validation of the `create_request` arguments (CLAUDE.md rule 6).
// The LLM can get things wrong, so nothing is trusted as-is.

export type RequestType = "room_booking" | "change_cancel" | "callback";

export type CreateRequestData = {
  type: RequestType;
  guestName: string;
  phone: string;
  language: "de" | "en";
  summary: string;
  urgent: boolean;
  email?: string;
  arrivalDate?: string;
  departureDate?: string;
  nights?: number;
  guests?: number;
  roomType?: string;
  bookingName?: string;
  changeDetails?: string;
  topic?: string;
  preferredTime?: string;
  notes?: string;
};

export type ParseResult =
  | { ok: true; data: CreateRequestData }
  | { ok: false; missing: string[] }; // arg names as the agent knows them

const REQUEST_TYPES: RequestType[] = ["room_booking", "change_cancel", "callback"];

export function parseCreateRequestArgs(args: unknown): ParseResult {
  const a = isRecord(args) ? args : {};
  const missing: string[] = [];
  const need = <T>(name: string, value: T | undefined): T | undefined => {
    if (value === undefined) missing.push(name);
    return value;
  };

  const type = need("request_type", oneOf(a.request_type, REQUEST_TYPES));
  const guestName = need("guest_name", text(a.guest_name));
  const phone = need("phone", normalizePhone(a.phone));
  const language = need("language", oneOf(a.language, ["de", "en"] as const));
  const summary = need("summary", text(a.summary));
  const urgent = need("urgent", bool(a.urgent));

  const arrivalDate = isoDate(a.arrival_date);
  let departureDate = isoDate(a.departure_date);
  const nights = positiveInt(a.nights);
  const guests = positiveInt(a.guests);

  // A given-but-invalid value counts as missing, so the agent asks again.
  if (a.arrival_date !== undefined && !arrivalDate) missing.push("arrival_date");
  if (a.departure_date !== undefined && !departureDate) missing.push("departure_date");
  if (arrivalDate && departureDate && departureDate <= arrivalDate) {
    missing.push("departure_date");
    departureDate = undefined;
  }

  const bookingName = text(a.booking_name);
  const changeDetails = text(a.change_details);
  const topic = text(a.topic);

  if (type === "room_booking") {
    if (!arrivalDate && !missing.includes("arrival_date")) missing.push("arrival_date");
    if (!departureDate && !nights && !missing.includes("departure_date")) {
      missing.push("departure_date");
    }
    if (!guests) missing.push("guests");
  } else if (type === "change_cancel") {
    if (!bookingName) missing.push("booking_name");
    if (!changeDetails) missing.push("change_details");
  } else if (type === "callback") {
    if (!topic) missing.push("topic");
  }

  if (missing.length > 0 || !type || !guestName || !phone || !language || !summary || urgent === undefined) {
    return { ok: false, missing };
  }

  return {
    ok: true,
    data: {
      type,
      guestName,
      phone,
      language,
      summary,
      urgent,
      email: text(a.email),
      arrivalDate,
      departureDate,
      nights,
      guests,
      roomType: text(a.room_type),
      bookingName,
      changeDetails,
      topic,
      preferredTime: text(a.preferred_time),
      notes: text(a.notes),
    },
  };
}

/**
 * "+49 176 1234-5678" → "+4917612345678". "0049…" becomes "+49…"; a German
 * national number "0176…" becomes "+49176…" (the hotel is in Germany).
 * Valid if "+" and digits, 6–20 characters.
 */
export function normalizePhone(value: unknown): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const raw = String(value).trim();
  let digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) {
    // already international
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0")) {
    digits = `49${digits.slice(1)}`;
  }
  const phone = `+${digits}`;
  return /^\+[1-9]\d{4,18}$/.test(phone) ? phone : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

function oneOf<T extends string>(value: unknown, options: readonly T[]): T | undefined {
  const v = text(value)?.toLowerCase();
  return options.find((option) => option === v);
}

function bool(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

function positiveInt(value: unknown): number | undefined {
  const n = typeof value === "string" ? Number(value.trim()) : value;
  return typeof n === "number" && Number.isInteger(n) && n > 0 && n <= 365 ? n : undefined;
}

/** "YYYY-MM-DD" that is a real calendar date (no 2026-02-30). */
function isoDate(value: unknown): string | undefined {
  const v = text(value);
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined;
  const [y, m, d] = v.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const real =
    date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  return real ? v : undefined;
}
