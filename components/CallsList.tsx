"use client";

import { useQuery } from "convex/react";
import { Plus } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { copy } from "@/lib/copy";
import { formatDuration, formatWhen } from "@/lib/time";

const c = copy.calls;

/** The 20 most recent calls: when, how long, summary, and the transcript on demand. */
export function CallsList() {
  const calls = useQuery(api.calls.list);

  return (
    <section aria-labelledby="calls-title" className="border border-foreground bg-card">
      <h2 id="calls-title" className="label-mono border-b border-foreground px-4 py-2 font-semibold">
        <span aria-hidden className="text-muted-foreground">07 / </span>
        {c.title}
      </h2>
      {calls === undefined ? (
        <div className="space-y-2 p-4" aria-hidden>
          {[0, 1].map((i) => (
            <div key={i} className="h-12 animate-pulse bg-muted" />
          ))}
        </div>
      ) : calls.length === 0 ? (
        <p className="label-mono p-6 text-center text-muted-foreground">{c.empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {calls.map((call) => {
            const live = call.status === "started";
            return (
              <li key={call._id} className="space-y-1 px-4 py-3">
                <div className="flex items-center justify-between gap-3 font-mono text-xs tabular-nums">
                  <span className="font-semibold">{formatWhen(call.startedAt ?? call.updatedAt)}</span>
                  {call.durationMs !== undefined ? (
                    <span className="text-muted-foreground">{formatDuration(call.durationMs)}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 uppercase text-primary">
                      <span aria-hidden className="animate-lamp size-2 bg-primary" />
                      {c.inProgress}
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {call.summary ?? (live ? c.inProgress : c.noSummary)}
                </p>
                {call.transcript && (
                  <details className="group">
                    <summary className="label-mono flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                      <Plus aria-hidden className="size-3.5 transition-transform group-open:rotate-45" />
                      {c.transcript}
                    </summary>
                    <pre className="max-h-72 overflow-auto whitespace-pre-wrap border-l-2 border-foreground bg-muted/60 p-3 font-mono text-xs leading-relaxed">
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
