"use client";

import { useMutation } from "convex/react";
import { AlertTriangle, Check, Phone, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { useCopy } from "@/components/LanguageProvider";
import { formatIsoDate, formatWhen } from "@/lib/time";


export function RequestCard({
  request,
  highlight = false,
}: {
  request: Doc<"requests">;
  highlight?: boolean;
}) {
  const copy = useCopy();
  const t = copy.request;
  const setStatus = useMutation(api.requests.setStatus);
  const done = request.status === "done";

  return (
    <article
      className={`border bg-card transition-colors duration-700 ${
        highlight ? "border-primary bg-brand-tint outline-2 outline-primary" : "border-foreground"
      } ${done ? "opacity-60" : ""}`}
    >
      {/* Header strip: reference, type and flags in mono, like a form header. */}
      <div className="label-mono flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-foreground px-4 py-2">
        <span className="font-semibold">{request.reference}</span>
        <span aria-hidden className="text-muted-foreground">/</span>
        <span>{t.types[request.type]}</span>
        <span aria-hidden className="text-muted-foreground">/</span>
        <span title={request.language === "de" ? "Deutsch" : "English"}>{request.language.toUpperCase()}</span>
        <span className="ml-auto flex items-center gap-2">
          {request.urgent && (
            <span className="inline-flex items-center gap-1 bg-primary px-2 py-0.5 font-semibold text-primary-foreground">
              <AlertTriangle aria-hidden className="size-3" />
              {t.urgent}
            </span>
          )}
          {done && (
            <span className="inline-flex items-center gap-1 border border-foreground px-2 py-0.5">
              <Check aria-hidden className="size-3" />
              {t.done}
            </span>
          )}
        </span>
      </div>

      <div className="space-y-4 p-4">
        <div>
          <h3 className="text-xl font-bold tracking-tight">{request.guestName}</h3>
          <a
            href={`tel:${request.phone}`}
            className="inline-flex min-h-11 items-center gap-1.5 font-mono text-sm underline decoration-1 underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
            aria-label={`${t.callPhone} ${request.phone}`}
          >
            <Phone aria-hidden className="size-3.5" />
            {request.phone}
          </a>
        </div>
        <p className="border-l-2 border-primary pl-3 text-sm leading-relaxed">{request.summary}</p>
        <TypeFields request={request} />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2">
        <span className="label-mono text-muted-foreground">
          {t.created} {formatWhen(request.createdAt, copy.locale)}
        </span>
        <button
          type="button"
          className={`label-mono inline-flex min-h-11 items-center gap-2 border border-foreground px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
            done ? "hover:bg-muted" : "bg-foreground text-background hover:border-primary hover:bg-primary"
          }`}
          onClick={() => setStatus({ id: request._id, status: done ? "new" : "done" })}
        >
          {done ? <RotateCcw aria-hidden className="size-3.5" /> : <Check aria-hidden className="size-3.5" />}
          {done ? t.reopen : t.markDone}
        </button>
      </div>
    </article>
  );
}

function TypeFields({ request: r }: { request: Doc<"requests"> }) {
  const copy = useCopy();
  const t = copy.request;
  const f = t.fields;
  const rows: [string, ReactNode][] = [];
  const add = (label: string, value: ReactNode | undefined) => {
    if (value !== undefined && value !== "") rows.push([label, value]);
  };

  if (r.type === "room_booking") {
    add(f.arrival, r.arrivalDate && formatIsoDate(r.arrivalDate, copy.locale));
    add(f.departure, r.departureDate && formatIsoDate(r.departureDate, copy.locale));
    add(f.nights, r.nights);
    add(f.guests, r.guests);
    add(f.roomType, r.roomType);
    add(f.email, r.email);
  } else if (r.type === "change_cancel") {
    add(f.bookingName, r.bookingName);
    add(f.arrival, r.arrivalDate && formatIsoDate(r.arrivalDate, copy.locale));
    add(f.changeDetails, r.changeDetails);
  } else {
    add(f.topic, r.topic);
    add(f.preferredTime, r.preferredTime);
  }
  add(f.notes, r.notes);

  if (rows.length === 0) return null;
  return (
    <dl className="grid grid-cols-1 border-t border-border text-sm sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0 border-b border-border py-2 sm:odd:pr-4 sm:even:border-l sm:even:pl-4">
          <dt className="label-mono text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 break-words font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
