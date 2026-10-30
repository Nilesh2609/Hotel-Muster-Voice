"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useCopy } from "@/components/LanguageProvider";

/** "Live" with a blinking lamp while the AI takes calls; a still grey "AI off" when switched off. */
export function LiveStatus() {
  const copy = useCopy();
  const settings = useQuery(api.settings.get);
  const on = settings?.aiEnabled ?? true;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold ${on ? "text-primary" : "text-muted-foreground"}`}
    >
      <span aria-hidden className={`size-2 ${on ? "animate-lamp bg-primary" : "bg-muted-foreground"}`} />
      {on ? copy.dashboard.live : copy.dashboard.aiOff}
    </span>
  );
}
