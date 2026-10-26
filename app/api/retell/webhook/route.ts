import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { verifyRetellRequest } from "@/lib/retell/verify";

// Retell's call webhook: logs each call (start, end, summary) by call_id.
const STATUS_BY_EVENT = {
  call_started: "started",
  call_ended: "ended",
  call_analyzed: "analyzed",
} as const;

type RetellCall = {
  call_id?: unknown;
  start_timestamp?: unknown;
  end_timestamp?: unknown;
  disconnection_reason?: unknown;
  transcript?: unknown;
  call_analysis?: { call_summary?: unknown };
};

const noContent = () => new Response(null, { status: 204 });
const str = (value: unknown) => (typeof value === "string" && value !== "" ? value : undefined);
const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : undefined);

export async function POST(req: Request) {
  // Verify against the raw body before parsing anything (CLAUDE.md rule 2).
  const rawBody = await req.text();
  const valid = await verifyRetellRequest(rawBody, req.headers.get("x-retell-signature"));
  if (!valid) return new Response(null, { status: 401 });

  let callId: string | undefined;
  try {
    const { event, call } = JSON.parse(rawBody) as { event?: string; call?: RetellCall };
    const status = STATUS_BY_EVENT[event as keyof typeof STATUS_BY_EVENT];
    callId = str(call?.call_id);
    // Other events (e.g. transcript_updated) are acknowledged and ignored.
    if (!status || !callId) return noContent();

    const serverSecret = process.env.CONVEX_SERVER_SECRET;
    if (!serverSecret) throw new Error("CONVEX_SERVER_SECRET is not set");

    await fetchMutation(
      api.calls.upsertFromWebhook,
      {
        serverSecret,
        callId,
        status,
        startedAt: num(call?.start_timestamp),
        endedAt: num(call?.end_timestamp),
        disconnectionReason: str(call?.disconnection_reason),
        transcript: str(call?.transcript),
        summary: str(call?.call_analysis?.call_summary),
      },
      { url: process.env.NEXT_PUBLIC_CONVEX_URL },
    );
  } catch (error) {
    // Never fail towards Retell; the call itself is unaffected.
    console.error("Retell webhook failed", { callId, error });
  }
  return noContent();
}
