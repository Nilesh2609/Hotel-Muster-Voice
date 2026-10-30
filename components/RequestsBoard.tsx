"use client";

import { useQuery } from "convex/react";
import { Inbox } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { RequestCard } from "@/components/RequestCard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { copy } from "@/lib/copy";

type Filter = "new" | "done" | "all";
const HIGHLIGHT_MS = 3000;

/** Live list of requests (Convex pushes changes, no refresh). New arrivals glow for 3 s. */
export function RequestsBoard() {
  const [filter, setFilter] = useState<Filter>("new");
  const requests = useQuery(api.requests.list, { status: filter });
  const highlighted = useNewArrivals(requests?.map((r) => r._id), filter);

  return (
    <section aria-labelledby="board-title" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="board-title" className="flex items-center gap-2 font-display text-2xl font-semibold">
          {copy.board.title}
          {requests !== undefined && (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-sans text-sm font-medium tabular-nums text-primary">
              {requests.length}
            </span>
          )}
        </h2>
        <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
          <TabsList className="h-auto rounded-full border bg-card p-1 shadow-xs">
            {(["new", "done", "all"] as const).map((value) => (
              <TabsTrigger
                key={value}
                value={value}
                className="min-h-11 min-w-16 rounded-full px-4 data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:shadow-sm"
              >
                {copy.board.tabs[value]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {requests === undefined ? (
        <div className="space-y-3">
          <p className="sr-only">{copy.board.loading}</p>
          {[0, 1, 2].map((i) => (
            <div key={i} aria-hidden className="h-44 animate-pulse rounded-2xl border bg-card" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/60 px-6 py-14 text-center">
          <span aria-hidden className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            <Inbox className="size-5" />
          </span>
          <p className="text-sm text-muted-foreground">{copy.board.empty}</p>
        </div>
      ) : (
        <ul className="grid gap-4">
          {requests.map((request) => (
            <li key={request._id}>
              <RequestCard request={request} highlight={highlighted.has(request._id)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// IDs that appeared after the first load of the current tab, kept for HIGHLIGHT_MS.
function useNewArrivals(ids: Id<"requests">[] | undefined, tab: Filter) {
  const seen = useRef<{ tab: Filter; ids: Set<string> } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [highlighted, setHighlighted] = useState<Set<string>>(new Set());
  const key = ids?.join(","); // stable dependency: changes only when the list does

  useEffect(() => {
    if (key === undefined) return;
    const current = key === "" ? [] : key.split(",");
    // First load, or a different tab: nothing counts as new.
    if (seen.current?.tab !== tab) {
      seen.current = { tab, ids: new Set(current) };
      return;
    }
    const fresh = current.filter((id) => !seen.current!.ids.has(id));
    if (fresh.length === 0) return;
    fresh.forEach((id) => seen.current!.ids.add(id));
    setHighlighted((prev) => new Set([...prev, ...fresh]));
    timers.current.push(
      setTimeout(() => {
        setHighlighted((prev) => new Set([...prev].filter((id) => !fresh.includes(id))));
      }, HIGHLIGHT_MS),
    );
  }, [key, tab]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return highlighted;
}
