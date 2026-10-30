"use client";

import { useQuery } from "convex/react";
import { AlertTriangle, Clock, Inbox, PhoneIncoming, type LucideIcon } from "lucide-react";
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
  const stats: { label: string; value: number | undefined; icon: LucideIcon; tone: string }[] = [
    { label: copy.stats.open, value: open?.length, icon: Inbox, tone: "bg-primary/10 text-primary" },
    {
      label: copy.stats.urgent,
      value: urgent,
      icon: AlertTriangle,
      tone: urgent ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground",
    },
    {
      label: copy.stats.callsToday,
      value:
        now === null
          ? undefined
          : calls?.filter((call) => isSameBerlinDay(call.startedAt ?? call.updatedAt, now)).length,
      icon: PhoneIncoming,
      tone: "bg-success/10 text-success",
    },
    { label: copy.stats.minutes, value: usage?.totalMinutes, icon: Clock, tone: "bg-brass/15 text-brass-foreground" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {stats.map(({ label, value, icon: Icon, tone }) => (
        <div
          key={label}
          className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5"
        >
          <span aria-hidden className={`grid size-9 place-items-center rounded-xl ${tone}`}>
            <Icon className="size-4.5" />
          </span>
          <div className="flex flex-col-reverse">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-display text-3xl font-semibold tabular-nums">{value ?? "–"}</dd>
          </div>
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
