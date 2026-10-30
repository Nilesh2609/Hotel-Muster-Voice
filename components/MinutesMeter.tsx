"use client";

import { useQuery } from "convex/react";
import { AlertTriangle, Sparkles } from "lucide-react";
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
      className={`rounded-2xl border p-5 shadow-xs ${
        warn ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30" : "bg-card"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="meter-title" className="flex items-center gap-2 text-sm font-medium">
          <Sparkles aria-hidden className="size-4 text-brand" />
          {m.title}
        </h2>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
          {m.calls(usage?.calls ?? 0)}
        </span>
      </div>
      <p className="mt-3 flex items-baseline gap-1.5 tabular-nums">
        <span className="font-display text-4xl font-semibold">{used}</span>
        <span className="text-sm text-muted-foreground">/ ~{m.totalMinutes} min</span>
      </p>
      <Progress
        value={percent}
        aria-label={m.used(used, m.totalMinutes)}
        className={`mt-3 h-2.5 bg-muted ${
          warn
            ? "[&>[data-slot=progress-indicator]]:bg-amber-500"
            : "[&>[data-slot=progress-indicator]]:bg-linear-to-r [&>[data-slot=progress-indicator]]:from-primary [&>[data-slot=progress-indicator]]:to-brand"
        }`}
      />
      <p className="mt-2 text-xs text-muted-foreground tabular-nums">
        {m.left(Math.max(0, m.totalMinutes - used))}
      </p>
      {warn && (
        <p className="mt-3 flex items-start gap-2 text-sm text-amber-900 dark:text-amber-200">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {m.warning}
        </p>
      )}
    </section>
  );
}
