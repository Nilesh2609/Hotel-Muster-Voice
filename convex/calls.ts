import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { assertServerSecret } from "./lib/secret";
import { callStatus } from "./schema";

/** Upserts a call by callId from Retell's webhook. Missing fields never erase stored ones. */
export const upsertFromWebhook = mutation({
  args: {
    serverSecret: v.string(),
    callId: v.string(),
    status: callStatus,
    startedAt: v.optional(v.number()),
    endedAt: v.optional(v.number()),
    disconnectionReason: v.optional(v.string()),
    transcript: v.optional(v.string()),
    summary: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { serverSecret, callId, ...incoming }) => {
    assertServerSecret(serverSecret);

    // Drop undefined keys so a later event can't blank out an earlier value.
    const updates = Object.fromEntries(
      Object.entries(incoming).filter(([, value]) => value !== undefined),
    ) as typeof incoming;

    const existing = await ctx.db
      .query("calls")
      .withIndex("by_callId", (q) => q.eq("callId", callId))
      .unique();

    const startedAt = updates.startedAt ?? existing?.startedAt;
    const endedAt = updates.endedAt ?? existing?.endedAt;
    const durationMs =
      startedAt !== undefined && endedAt !== undefined
        ? Math.max(0, endedAt - startedAt)
        : existing?.durationMs;

    const fields = {
      ...updates,
      ...(durationMs !== undefined && { durationMs }),
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, fields);
    } else {
      await ctx.db.insert("calls", { callId, ...fields });
    }
    return null;
  },
});

/** Newest 20 calls. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("calls")
      .withIndex("by_updatedAt")
      .order("desc")
      .take(20);
  },
});

/** Call count and total minutes (1 decimal) for the free-minutes meter. */
export const usage = query({
  args: {},
  returns: v.object({ calls: v.number(), totalMinutes: v.number() }),
  handler: async (ctx) => {
    let calls = 0;
    let totalMs = 0;
    for await (const call of ctx.db.query("calls")) {
      calls++;
      totalMs += call.durationMs ?? 0;
    }
    return { calls, totalMinutes: Math.round(totalMs / 6000) / 10 };
  },
});
