"use client";

import { useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@/convex/_generated/api";
import { copy } from "@/lib/copy";
import { isSameBerlinDay } from "@/lib/time";

/** Four headline numbers for the owner, updated live. */
export function StatsBar() {
  const open = useQuery(api.requests.list, { status: "new" });
  const calls = useQuery(api.calls.list);
  const usage = useQuery(api.calls.usage);

  const now = useNow();
  const urgent = open?.filter((r) => r.urgent).length;
  const stats = [
    { label: copy.stats.open, value: open?.length },
    // Urgent turns maroon only when there is something urgent; the label says what it is.
    { label: copy.stats.urgent, value: urgent, accent: !!urgent },
    {
      label: copy.stats.callsToday,
      value:
        now === null
          ? undefined
          : calls?.filter((call) => isSameBerlinDay(call.startedAt ?? call.updatedAt, now)).length,
    },
    { label: copy.stats.minutes, value: usage?.totalMinutes },
  ];

  return (
    <dl className="grid grid-cols-2 border-y border-foreground sm:grid-cols-4">
      {stats.map(({ label, value, accent }, i) => (
        <div
          key={label}
          className={`flex flex-col-reverse justify-between gap-6 border-border p-4 sm:p-5 ${
            i % 2 === 1 ? "border-l" : ""
          } ${i >= 2 ? "border-t sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}
        >
          <dt className="label-mono text-muted-foreground">
            <span aria-hidden>{String(i + 1).padStart(2, "0")} / </span>
            {label}
          </dt>
          <dd
            className={`text-5xl font-bold tracking-tighter tabular-nums sm:text-6xl ${
              accent ? "text-primary" : ""
            }`}
          >
            {value ?? "–"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Current time, read after mount (not during prerender) and refreshed each minute.
function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
