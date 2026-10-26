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
  const stats = [
    { label: copy.stats.open, value: open?.length },
    { label: copy.stats.urgent, value: open?.filter((r) => r.urgent).length },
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
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map(({ label, value }) => (
        <div key={label} className="rounded-xl border p-4">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{value ?? "–"}</dd>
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
