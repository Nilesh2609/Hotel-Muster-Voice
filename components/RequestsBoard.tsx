"use client";

import { useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { RequestCard } from "@/components/RequestCard";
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
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-foreground pb-3">
        <h2 id="board-title" className="flex items-baseline gap-3 text-2xl font-bold tracking-tight">
          <span aria-hidden className="label-mono text-muted-foreground">05</span>
          {copy.board.title}
          {requests !== undefined && (
            <span className="font-mono text-base font-normal tabular-nums text-muted-foreground">
              [{requests.length}]
            </span>
          )}
        </h2>
        {/* Plain toggle buttons: the pressed one is inverted (and announced as pressed). */}
        <div role="group" aria-label={copy.board.filterLabel} className="flex border border-foreground">
          {(["new", "done", "all"] as const).map((value, i) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`label-mono min-h-11 min-w-16 px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                i > 0 ? "border-l border-foreground" : ""
              } ${filter === value ? "bg-foreground font-semibold text-background" : "hover:bg-muted"}`}
            >
              {copy.board.tabs[value]}
            </button>
          ))}
        </div>
      </div>

      {requests === undefined ? (
        <div className="space-y-3">
          <p className="sr-only">{copy.board.loading}</p>
          {[0, 1, 2].map((i) => (
            <div key={i} aria-hidden className="h-44 animate-pulse border border-border bg-card" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="border border-dashed border-foreground/40 px-6 py-14 text-center">
          <p className="label-mono text-muted-foreground">{copy.board.empty}</p>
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
