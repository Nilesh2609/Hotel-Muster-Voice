"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useCopy } from "@/components/LanguageProvider";


/** Owner switch: AI receptionist on, or every call goes to the normal reception line. */
export function AgentToggle() {
  const copy = useCopy();
  const a = copy.agent;
  const settings = useQuery(api.settings.get);
  const setAiEnabled = useMutation(api.settings.setAiEnabled);
  const on = settings?.aiEnabled ?? true;
  const loading = settings === undefined;

  return (
    <section
      aria-labelledby="agent-title"
      className={`flex items-center justify-between gap-4 border px-4 py-3 ${
        on ? "border-foreground bg-card" : "border-primary bg-brand-tint"
      }`}
    >
      <div className="min-w-0">
        <h2 id="agent-title" className="label-mono font-semibold">
          {a.title}: <span className={on ? "" : "text-primary"}>{on ? a.on : a.off}</span>
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {on ? (
            a.onHint
          ) : (
            <>
              {a.offHint}{" "}
              <span className="whitespace-nowrap font-mono text-foreground">{copy.receptionPhoneDisplay}</span>
            </>
          )}
        </p>
      </div>
      {/* A real switch: announced as on/off, and the knob position + label show the state. */}
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={on ? a.turnOff : a.turnOn}
        disabled={loading}
        onClick={() => setAiEnabled({ aiEnabled: !on })}
        className="group flex min-h-11 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
      >
        <span aria-hidden className="label-mono w-7 text-right font-semibold">
          {on ? a.on : a.off}
        </span>
        <span
          aria-hidden
          className={`relative h-7 w-12 border-2 transition-colors ${
            on ? "border-foreground bg-foreground" : "border-primary bg-card"
          }`}
        >
          <span
            className={`absolute top-0.5 size-5 transition-all ${
              on ? "left-[calc(100%-1.375rem)] bg-background" : "left-0.5 bg-primary"
            }`}
          />
        </span>
      </button>
    </section>
  );
}
