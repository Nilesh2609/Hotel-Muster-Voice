"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { copy } from "@/lib/copy";
import { formatDuration, formatWhen } from "@/lib/time";

const c = copy.calls;

/** The 20 most recent calls: when, how long, summary, and the transcript on demand. */
export function CallsList() {
  const calls = useQuery(api.calls.list);

  return (
    <section aria-labelledby="calls-title" className="space-y-3">
      <h2 id="calls-title" className="text-lg font-semibold">
        {c.title}
      </h2>
      {calls === undefined ? null : calls.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          {c.empty}
        </p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {calls.map((call) => (
            <li key={call._id} className="space-y-1 p-4">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{formatWhen(call.startedAt ?? call.updatedAt)}</span>
                <span className="tabular-nums text-muted-foreground">
                  {call.durationMs !== undefined ? formatDuration(call.durationMs) : c.inProgress}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {call.summary ?? (call.status === "started" ? c.inProgress : c.noSummary)}
              </p>
              {call.transcript && (
                <details className="text-sm">
                  <summary className="flex min-h-11 cursor-pointer items-center font-medium text-primary focus-visible:outline-2 focus-visible:outline-ring">
                    {c.transcript}
                  </summary>
                  <pre className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap rounded-md bg-muted p-3 font-sans text-xs leading-relaxed">
                    {call.transcript}
                  </pre>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
