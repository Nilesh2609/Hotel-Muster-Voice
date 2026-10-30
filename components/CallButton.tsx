"use client";

import { ArrowRight, Phone, PhoneOff } from "lucide-react";
import { useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
import type { RetellClient, WebCallSession } from "retell-client-js-sdk";
import { api } from "@/convex/_generated/api";
import { useCopy } from "@/components/LanguageProvider";

// The only file that talks to Retell in the browser (CLAUDE.md §3). It gets the
// public key and agent ID only; the secret API key never reaches the browser.
const PUBLIC_KEY = process.env.NEXT_PUBLIC_RETELL_PUBLIC_KEY;
const AGENT_ID = process.env.NEXT_PUBLIC_RETELL_AGENT_ID;

type Phase = "idle" | "connecting" | "live" | "ended" | "error";
type ErrorKind = "micBlocked" | "noMic" | "notConfigured" | "failed";

export function CallButton() {
  const copy = useCopy();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<ErrorKind | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const clientRef = useRef<RetellClient | null>(null);
  const callRef = useRef<WebCallSession | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const hungUpRef = useRef(false);
  // Owner switch on the dashboard. While it is off, callers get the normal reception line.
  const settings = useQuery(api.settings.get);

  // Load the SDK after the page renders (it needs the browser), so a tap can
  // start the call immediately: phones only show the mic prompt right after a tap.
  useEffect(() => {
    if (!PUBLIC_KEY || !AGENT_ID) return;
    let cancelled = false;
    import("retell-client-js-sdk").then(({ RetellClient }) => {
      if (!cancelled) clientRef.current = new RetellClient({ key: PUBLIC_KEY });
    });
    return () => {
      cancelled = true;
      void callRef.current?.end();
    };
  }, []);

  // Live timer (mm:ss).
  useEffect(() => {
    if (phase !== "live") return;
    const id = setInterval(() => {
      if (startedAtRef.current) setElapsed(Date.now() - startedAtRef.current);
    }, 500);
    return () => clearInterval(id);
  }, [phase]);

  function startCall() {
    // No double calls: ignore taps while a call is connecting or live.
    if (phase === "connecting" || phase === "live") return;
    if (!PUBLIC_KEY || !AGENT_ID) {
      setError("notConfigured");
      setPhase("error");
      return;
    }
    const client = clientRef.current;
    if (!client) return; // SDK still loading; the next tap works.

    setError(null);
    setElapsed(0);
    startedAtRef.current = null;
    hungUpRef.current = false;
    setPhase("connecting");

    callRef.current = client.createWebCall({
      agent_id: AGENT_ID,
      hooks: {
        onStatus: (status) => {
          if (status === "live") {
            startedAtRef.current = Date.now();
            setPhase("live");
          }
        },
        onError: (err) => setError(classifyError(err)),
        // Always reset the UI when the call ends, however it ended.
        onEnd: () => {
          callRef.current = null;
          const failedToConnect = !startedAtRef.current && !hungUpRef.current;
          if (failedToConnect) setError((e) => e ?? "failed");
          setPhase(failedToConnect ? "error" : "ended");
        },
      },
    });
  }

  async function endCall() {
    hungUpRef.current = true;
    await callRef.current?.end();
  }

  const inCall = phase === "connecting" || phase === "live";
  // A call already running is never cut off; the switch applies to the next call.
  const aiOff = settings?.aiEnabled === false && !inCall;

  if (aiOff) {
    return (
      <div className="flex flex-col gap-4">
        <p
          role="status"
          aria-live="polite"
          className="label-mono flex min-h-8 items-center gap-2 border-y border-foreground py-1.5 font-semibold"
        >
          <span aria-hidden className="size-2.5 bg-foreground" />
          {copy.call.aiOff} · {copy.receptionPhoneDisplay}
        </p>
        <a
          href={`tel:${copy.receptionPhone}`}
          className="group flex min-h-20 w-full items-center justify-between gap-4 bg-foreground px-5 text-lg font-bold tracking-tight text-background transition-colors hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-xl"
        >
          <span className="flex items-center gap-3">
            <Phone aria-hidden className="size-6" />
            {copy.call.callReception}
          </span>
          <span className="font-mono text-sm font-normal">{copy.receptionPhoneDisplay}</span>
        </a>
        <p className="font-mono text-xs leading-relaxed text-muted-foreground">{copy.call.aiOffNote}</p>
      </div>
    );
  }

  const statusText =
    phase === "live"
      ? `${copy.call.live} · ${formatTimer(elapsed)}`
      : phase === "connecting"
        ? copy.call.connecting
        : phase === "ended"
          ? `${copy.call.ended} · ${formatTimer(elapsed)}`
          : copy.call.idle;

  const label = inCall
    ? copy.call.end
    : phase === "ended" || phase === "error"
      ? copy.call.again
      : copy.call.start;

  return (
    <div className="flex flex-col gap-4">
      {/* Status readout: lamp + text, so the state never depends on colour alone. */}
      <p
        role="status"
        aria-live="polite"
        className="label-mono flex min-h-8 items-center justify-between gap-3 border-y border-foreground py-1.5 tabular-nums"
      >
        <span className="flex items-center gap-2 font-semibold">
          <span
            aria-hidden
            className={`size-2.5 ${
              phase === "live" ? "animate-lamp bg-primary" : phase === "connecting" ? "animate-lamp bg-foreground" : "bg-muted-foreground/40"
            }`}
          />
          {statusText}
        </span>
        <span aria-hidden className="text-muted-foreground">
          {copy.call.languages}
        </span>
      </p>

      <button
        type="button"
        onClick={inCall ? endCall : startCall}
        className={`group flex min-h-20 w-full items-center justify-between gap-4 px-5 text-left text-lg font-bold tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-xl ${
          inCall
            ? "bg-foreground text-background hover:bg-foreground/85"
            : "bg-primary text-primary-foreground hover:bg-foreground"
        }`}
      >
        <span className="flex items-center gap-3">
          {inCall ? <PhoneOff aria-hidden className="size-6" /> : <Phone aria-hidden className="size-6" />}
          {label}
        </span>
        <ArrowRight aria-hidden className="size-6 transition-transform group-hover:translate-x-1" />
      </button>

      {error && (
        <p role="alert" className="border-l-2 border-primary pl-3 text-sm font-medium text-primary">
          {copy.call[error]}
        </p>
      )}

      <div className="space-y-1 font-mono text-xs leading-relaxed text-muted-foreground">
        <p>{copy.call.aiNote}</p>
        <p>{copy.call.speakerTip}</p>
      </div>
    </div>
  );
}

function classifyError(err: Error): ErrorKind {
  const name = err.name;
  const message = err.message.toLowerCase();
  if (name === "NotAllowedError" || message.includes("permission")) return "micBlocked";
  if (name === "NotFoundError" || message.includes("requested device not found")) return "noMic";
  return "failed";
}

function formatTimer(ms: number): string {
  const total = Math.floor(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
