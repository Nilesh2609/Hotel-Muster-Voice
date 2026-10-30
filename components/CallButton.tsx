"use client";

import { Phone, PhoneOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { RetellClient, WebCallSession } from "retell-client-js-sdk";
import { copy } from "@/lib/copy";

// The only file that talks to Retell in the browser (CLAUDE.md §3). It gets the
// public key and agent ID only; the secret API key never reaches the browser.
const PUBLIC_KEY = process.env.NEXT_PUBLIC_RETELL_PUBLIC_KEY;
const AGENT_ID = process.env.NEXT_PUBLIC_RETELL_AGENT_ID;

type Phase = "idle" | "connecting" | "live" | "ended" | "error";
type ErrorKind = "micBlocked" | "noMic" | "notConfigured" | "failed";

export function CallButton() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<ErrorKind | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const clientRef = useRef<RetellClient | null>(null);
  const callRef = useRef<WebCallSession | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const hungUpRef = useRef(false);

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
    <div className="flex flex-col items-center gap-6 text-center">
      <p
        role="status"
        aria-live="polite"
        className={`inline-flex min-h-8 items-center gap-2 rounded-full px-3.5 py-1 text-sm font-medium tabular-nums ${
          phase === "live"
            ? "bg-success/10 text-success"
            : phase === "connecting"
              ? "bg-brass/15 text-brass-foreground"
              : "bg-muted text-muted-foreground"
        }`}
      >
        {inCall && (
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-current" />
          </span>
        )}
        {statusText}
      </p>

      {/* Big round button: the whole column (circle + label) is one tap target. */}
      <button
        type="button"
        onClick={inCall ? endCall : startCall}
        className="group flex flex-col items-center gap-3 rounded-3xl p-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
      >
        <span className="relative grid size-28 place-items-center">
          {inCall && (
            <>
              <span aria-hidden className={`animate-call-ring absolute inset-0 rounded-full ${phase === "live" ? "bg-success" : "bg-brass"}`} />
              <span
                aria-hidden
                className={`animate-call-ring absolute inset-0 rounded-full [animation-delay:1.1s] ${phase === "live" ? "bg-success" : "bg-brass"}`}
              />
            </>
          )}
          <span
            className={`relative grid size-28 place-items-center rounded-full text-white shadow-lg transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${
              inCall
                ? "bg-linear-to-b from-red-500 to-red-700 shadow-red-700/30"
                : "bg-linear-to-b from-emerald-500 to-emerald-700 shadow-emerald-700/30"
            }`}
          >
            {inCall ? <PhoneOff aria-hidden className="size-10" /> : <Phone aria-hidden className="size-10" />}
          </span>
        </span>
        <span className="text-lg font-semibold">{label}</span>
      </button>

      {error && (
        <p role="alert" className="max-w-sm rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {copy.call[error]}
        </p>
      )}

      <div className="max-w-sm space-y-1 text-sm text-muted-foreground">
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
