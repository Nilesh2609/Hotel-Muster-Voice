"use client";

import { useQuery } from "convex/react";
import { ChevronDown, PhoneCall } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { copy } from "@/lib/copy";
import { formatDuration, formatWhen } from "@/lib/time";

const c = copy.calls;

/** The 20 most recent calls: when, how long, summary, and the transcript on demand. */
export function CallsList() {
  const calls = useQuery(api.calls.list);

  return (
    <section aria-labelledby="calls-title" className="rounded-2xl border bg-card shadow-xs">
      <h2 id="calls-title" className="flex items-center gap-2 border-b px-5 py-4 font-display text-lg font-semibold">
        <PhoneCall aria-hidden className="size-4 text-primary" />
        {c.title}
      </h2>
      {calls === undefined ? (
        <div className="space-y-3 p-5" aria-hidden>
          {[0, 1].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : calls.length === 0 ? (
        <p className="p-8 text-center text-sm text-muted-foreground">{c.empty}</p>
      ) : (
        <ul className="divide-y">
          {calls.map((call) => {
            const live = call.status === "started";
            return (
              <li key={call._id} className="space-y-1.5 px-5 py-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{formatWhen(call.startedAt ?? call.updatedAt)}</span>
                  {call.durationMs !== undefined ? (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
                      {formatDuration(call.durationMs)}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                      <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-success" />
                      {c.inProgress}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {call.summary ?? (live ? c.inProgress : c.noSummary)}
                </p>
                {call.transcript && (
                  <details className="group text-sm">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 font-medium text-primary focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                      {c.transcript}
                      <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
                    </summary>
                    <pre className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-muted p-3 font-sans text-xs leading-relaxed">
                      {call.transcript}
                    </pre>
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
