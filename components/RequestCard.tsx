"use client";

import { useMutation } from "convex/react";
import { AlertTriangle, CheckCircle2, Phone, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { copy } from "@/lib/copy";
import { formatIsoDate, formatWhen } from "@/lib/time";

const t = copy.request;

export function RequestCard({
  request,
  highlight = false,
}: {
  request: Doc<"requests">;
  highlight?: boolean;
}) {
  const setStatus = useMutation(api.requests.setStatus);
  const done = request.status === "done";

  return (
    <Card
      className={`gap-4 py-4 transition-colors duration-1000 ${
        highlight ? "bg-amber-50 ring-2 ring-amber-300 dark:bg-amber-950/40" : ""
      } ${done ? "opacity-75" : ""}`}
    >
      <CardHeader className="gap-2 px-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{t.types[request.type]}</Badge>
          {request.urgent && (
            <Badge variant="destructive">
              <AlertTriangle aria-hidden />
              {t.urgent}
            </Badge>
          )}
          {done && (
            <Badge variant="outline">
              <CheckCircle2 aria-hidden />
              {t.done}
            </Badge>
          )}
          <Badge variant="outline" title={request.language === "de" ? "Deutsch" : "English"}>
            {request.language.toUpperCase()}
          </Badge>
          <span className="ml-auto font-mono text-sm text-muted-foreground">
            {request.reference}
          </span>
        </div>
        <div>
          <h3 className="text-base font-semibold">{request.guestName}</h3>
          <a
            href={`tel:${request.phone}`}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            aria-label={`${t.callPhone} ${request.phone}`}
          >
            <Phone aria-hidden className="size-4" />
            {request.phone}
          </a>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 px-4">
        <p className="text-sm">{request.summary}</p>
        <TypeFields request={request} />
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3 px-4">
        <span className="text-xs text-muted-foreground">
          {t.created} {formatWhen(request.createdAt)}
        </span>
        <Button
          variant={done ? "outline" : "default"}
          className="min-h-11"
          onClick={() => setStatus({ id: request._id, status: done ? "new" : "done" })}
        >
          {done ? <RotateCcw aria-hidden /> : <CheckCircle2 aria-hidden />}
          {done ? t.reopen : t.markDone}
        </Button>
      </CardFooter>
    </Card>
  );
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
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
