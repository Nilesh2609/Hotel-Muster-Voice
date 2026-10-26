"use client";

import { useQuery } from "convex/react";
import { AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { api } from "@/convex/_generated/api";
import { copy } from "@/lib/copy";

const m = copy.meter;

/** How much of the free Retell credit test calls have used (from logged call durations). */
export function MinutesMeter() {
  const usage = useQuery(api.calls.usage);
  const used = usage?.totalMinutes ?? 0;
  const warn = used > m.warnAt;
  const percent = Math.min(100, (used / m.totalMinutes) * 100);

  return (
    <section
      aria-labelledby="meter-title"
      className={`rounded-xl border p-4 ${warn ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30" : ""}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="meter-title" className="text-sm font-medium">
          {m.title}
        </h2>
        <span className="text-xs text-muted-foreground">{m.calls(usage?.calls ?? 0)}</span>
      </div>
      <p className="mt-1 text-sm tabular-nums">{m.used(used, m.totalMinutes)}</p>
      <Progress
        value={percent}
        aria-label={m.used(used, m.totalMinutes)}
        className={`mt-3 ${warn ? "[&>[data-slot=progress-indicator]]:bg-amber-500" : ""}`}
      />
      {warn && (
        <p className="mt-3 flex items-start gap-2 text-sm text-amber-900 dark:text-amber-200">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {m.warning}
        </p>
      )}
    </section>
  );
}
