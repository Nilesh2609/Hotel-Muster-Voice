"use client";

import { Phone, PhoneOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { RetellClient, WebCallSession } from "retell-client-js-sdk";
import { Button } from "@/components/ui/button";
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

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p role="status" aria-live="polite" className="min-h-6 text-base font-medium tabular-nums">
        {statusText}
      </p>

      {inCall ? (
        <Button
          type="button"
          onClick={endCall}
          className="h-16 min-w-56 rounded-full bg-red-600 px-8 text-lg text-white hover:bg-red-700 focus-visible:ring-red-600/50"
        >
          <PhoneOff aria-hidden className="size-6" />
          {copy.call.end}
        </Button>
      ) : (
        <Button
          type="button"
          onClick={startCall}
          className="h-16 min-w-56 rounded-full bg-emerald-600 px-8 text-lg text-white hover:bg-emerald-700 focus-visible:ring-emerald-600/50"
        >
          <Phone aria-hidden className="size-6" />
          {phase === "ended" || phase === "error" ? copy.call.again : copy.call.start}
        </Button>
      )}

      {error && (
        <p role="alert" className="max-w-sm text-sm text-destructive">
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
