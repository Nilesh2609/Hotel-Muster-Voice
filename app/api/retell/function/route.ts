import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { parseCreateRequestArgs } from "@/lib/retell/requestArgs";
import { verifyRetellRequest } from "@/lib/retell/verify";

// Retell's custom function `create_request`. The agent's prompt depends on these
// exact response shapes, always with HTTP 200 (CLAUDE.md rule 5).
type AgentResponse =
  | { status: "saved"; reference: string }
  | { status: "missing_fields"; fields: string[] }
  | { status: "error" };

const reply = (body: AgentResponse) => Response.json(body, { status: 200 });

export async function POST(req: Request) {
  // Verify against the raw body before parsing anything (CLAUDE.md rule 2).
  const rawBody = await req.text();
  const valid = await verifyRetellRequest(rawBody, req.headers.get("x-retell-signature"));
  if (!valid) return new Response(null, { status: 401 });

  let callId: string | undefined;
  try {
    const body = JSON.parse(rawBody) as {
      name?: unknown;
      args?: unknown;
      call?: { call_id?: unknown };
    };
    callId = typeof body.call?.call_id === "string" ? body.call.call_id : undefined;
    if (body.name !== "create_request" || !callId) {
      console.error("create_request: unexpected payload", { name: body.name, callId });
      return reply({ status: "error" });
    }

    const parsed = parseCreateRequestArgs(body.args);
    if (!parsed.ok) return reply({ status: "missing_fields", fields: parsed.missing });

    const { data } = parsed;
    const serverSecret = process.env.CONVEX_SERVER_SECRET;
    if (!serverSecret) throw new Error("CONVEX_SERVER_SECRET is not set");

    // Same call + type + phone + arrival → same row, so Retell's retries don't duplicate.
    const dedupeKey = `${callId}:${data.type}:${data.phone}:${data.arrivalDate ?? ""}`;
    const { reference } = await fetchMutation(
      api.requests.saveFromAgent,
      { serverSecret, callId, dedupeKey, ...data },
      { url: process.env.NEXT_PUBLIC_CONVEX_URL },
    );
    return reply({ status: "saved", reference });
  } catch (error) {
    console.error("create_request failed", { callId, error });
    return reply({ status: "error" });
  }
}
