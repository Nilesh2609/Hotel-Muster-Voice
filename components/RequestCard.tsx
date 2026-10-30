"use client";

import { useMutation } from "convex/react";
import { AlertTriangle, BedDouble, CalendarClock, CheckCircle2, Phone, PhoneCall, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { copy } from "@/lib/copy";
import { formatIsoDate, formatWhen } from "@/lib/time";

const t = copy.request;

// One icon and accent colour per request type, so cards are scannable at a glance
// (the type is always written out too, never shown by colour alone).
const typeStyle = {
  room_booking: { icon: BedDouble, accent: "bg-primary", chip: "bg-primary/10 text-primary" },
  change_cancel: { icon: CalendarClock, accent: "bg-brass", chip: "bg-brass/15 text-brass-foreground" },
  callback: { icon: PhoneCall, accent: "bg-sky-600", chip: "bg-sky-600/10 text-sky-700 dark:text-sky-300" },
} as const;

export function RequestCard({
  request,
  highlight = false,
}: {
  request: Doc<"requests">;
  highlight?: boolean;
}) {
  const setStatus = useMutation(api.requests.setStatus);
  const done = request.status === "done";
  const style = typeStyle[request.type];
  const TypeIcon = style.icon;

  return (
    <Card
      className={`relative gap-4 overflow-hidden rounded-2xl py-5 shadow-xs transition-all duration-700 hover:shadow-md ${
        highlight ? "bg-amber-50 ring-2 ring-brass dark:bg-amber-950/40" : ""
      } ${done ? "opacity-70" : ""}`}
    >
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${request.urgent ? "bg-destructive" : style.accent}`} />
      <CardHeader className="gap-3 px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.chip}`}>
            <TypeIcon aria-hidden className="size-3.5" />
            {t.types[request.type]}
          </span>
          {request.urgent && (
            <Badge variant="destructive" className="py-1">
              <AlertTriangle aria-hidden />
              {t.urgent}
            </Badge>
          )}
          {done && (
            <Badge variant="outline" className="py-1 text-success">
              <CheckCircle2 aria-hidden />
              {t.done}
            </Badge>
          )}
          <Badge variant="outline" className="py-1" title={request.language === "de" ? "Deutsch" : "English"}>
            {request.language.toUpperCase()}
          </Badge>
          <span className="ml-auto rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
            {request.reference}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary font-display text-base font-semibold text-secondary-foreground"
          >
            {initials(request.guestName)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-semibold">{request.guestName}</h3>
            <a
              href={`tel:${request.phone}`}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`${t.callPhone} ${request.phone}`}
            >
              <Phone aria-hidden className="size-3.5" />
              {request.phone}
            </a>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-5">
        <p className="rounded-xl bg-muted/70 px-4 py-3 text-sm leading-relaxed">{request.summary}</p>
        <TypeFields request={request} />
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 border-t px-5 pt-4 [.border-t]:pt-4">
        <span className="text-xs text-muted-foreground">
          {t.created} {formatWhen(request.createdAt)}
        </span>
        <Button
          variant={done ? "outline" : "default"}
          className="min-h-11 rounded-full px-5"
          onClick={() => setStatus({ id: request._id, status: done ? "new" : "done" })}
        >
          {done ? <RotateCcw aria-hidden /> : <CheckCircle2 aria-hidden />}
          {done ? t.reopen : t.markDone}
        </Button>
      </CardFooter>
    </Card>
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

function TypeFields({ request: r }: { request: Doc<"requests"> }) {
  const f = t.fields;
  const rows: [string, ReactNode][] = [];
  const add = (label: string, value: ReactNode | undefined) => {
    if (value !== undefined && value !== "") rows.push([label, value]);
  };

  if (r.type === "room_booking") {
    add(f.arrival, r.arrivalDate && formatIsoDate(r.arrivalDate));
    add(f.departure, r.departureDate && formatIsoDate(r.departureDate));
    add(f.nights, r.nights);
    add(f.guests, r.guests);
    add(f.roomType, r.roomType);
    add(f.email, r.email);
  } else if (r.type === "change_cancel") {
    add(f.bookingName, r.bookingName);
    add(f.arrival, r.arrivalDate && formatIsoDate(r.arrivalDate));
    add(f.changeDetails, r.changeDetails);
  } else {
    add(f.topic, r.topic);
    add(f.preferredTime, r.preferredTime);
  }
  add(f.notes, r.notes);

  if (rows.length === 0) return null;
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 break-words font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
