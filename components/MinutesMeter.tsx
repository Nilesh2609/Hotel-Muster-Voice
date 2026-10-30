"use client";

import { useQuery } from "convex/react";
import { AlertTriangle } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { copy } from "@/lib/copy";

const m = copy.meter;
const SEGMENTS = 20; // one block = 3 of the ~60 free minutes

/** How much of the free Retell credit test calls have used (from logged call durations). */
export function MinutesMeter() {
  const usage = useQuery(api.calls.usage);
  const used = usage?.totalMinutes ?? 0;
  const warn = used > m.warnAt;
  const filled = Math.min(SEGMENTS, Math.ceil((used / m.totalMinutes) * SEGMENTS));

  return (
    <section aria-labelledby="meter-title" className="border border-foreground bg-card">
      <div className="label-mono flex items-center justify-between gap-3 border-b border-foreground px-4 py-2">
        <h2 id="meter-title" className="font-semibold">
          <span aria-hidden className="text-muted-foreground">06 / </span>
          {m.title}
        </h2>
        <span className="text-muted-foreground">{m.calls(usage?.calls ?? 0)}</span>
      </div>
      <div className="p-4">
        <p className="flex items-baseline gap-2 tabular-nums">
          <span className="text-5xl font-bold tracking-tighter">{used}</span>
          <span className="font-mono text-sm text-muted-foreground">/ ~{m.totalMinutes} min</span>
        </p>
        {/* Segmented gauge: blocks read like an instrument, not a decoration. */}
        <div
          role="progressbar"
          aria-label={m.used(used, m.totalMinutes)}
          aria-valuemin={0}
          aria-valuemax={m.totalMinutes}
          aria-valuenow={Math.min(used, m.totalMinutes)}
          className="mt-4 grid grid-cols-20 gap-0.5"
        >
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span
              key={i}
              className={`h-5 ${i < filled ? (warn ? "bg-primary" : "bg-foreground") : "bg-muted"}`}
            />
          ))}
        </div>
        <div className="label-mono mt-2 flex justify-between text-muted-foreground tabular-nums">
          <span>0</span>
          <span>{m.left(Math.max(0, m.totalMinutes - used))}</span>
          <span>{m.totalMinutes}</span>
        </div>
        {warn && (
          <p className="mt-4 flex items-start gap-2 border-l-2 border-primary pl-3 text-sm font-medium text-primary">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
            {m.warning}
          </p>
        )}
      </div>
    </section>
  );
}
