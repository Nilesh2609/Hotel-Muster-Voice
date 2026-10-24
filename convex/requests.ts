import { v } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import { assertServerSecret } from "./lib/secret";
import { language, requestStatus, requestType } from "./schema";

const MAX_REFERENCE_TRIES = 20;

/** Saves a request from the agent. Same dedupeKey → same row and reference (Retell retries). */
export const saveFromAgent = mutation({
  args: {
    serverSecret: v.string(),
    callId: v.string(),
    dedupeKey: v.string(),
    type: requestType,
    guestName: v.string(),
    phone: v.string(),
    language,
    summary: v.string(),
    urgent: v.boolean(),
    email: v.optional(v.string()),
    arrivalDate: v.optional(v.string()),
    departureDate: v.optional(v.string()),
    nights: v.optional(v.number()),
    guests: v.optional(v.number()),
    roomType: v.optional(v.string()),
    bookingName: v.optional(v.string()),
    changeDetails: v.optional(v.string()),
    topic: v.optional(v.string()),
    preferredTime: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  returns: v.object({ reference: v.string() }),
  handler: async (ctx, { serverSecret, ...fields }) => {
    assertServerSecret(serverSecret);

    const existing = await ctx.db
      .query("requests")
      .withIndex("by_dedupeKey", (q) => q.eq("dedupeKey", fields.dedupeKey))
      .unique();
    if (existing) return { reference: existing.reference };

    const reference = await newReference(ctx);
    await ctx.db.insert("requests", {
      ...fields,
      reference,
      status: "new",
      createdAt: Date.now(),
    });
    return { reference };
  },
});

// "R-" + 4 random digits, re-rolled until unused. Mutations are transactional,
// so two concurrent saves can't both claim the same reference.
async function newReference(ctx: MutationCtx) {
  for (let i = 0; i < MAX_REFERENCE_TRIES; i++) {
    const reference = `R-${Math.floor(1000 + Math.random() * 9000)}`;
    const taken = await ctx.db
      .query("requests")
      .withIndex("by_reference", (q) => q.eq("reference", reference))
      .first();
    if (!taken) return reference;
  }
  throw new Error("Could not find a free reference number.");
}

/** Newest first, max 100. */
export const list = query({
  args: {
    status: v.optional(v.union(requestStatus, v.literal("all"))),
  },
  handler: async (ctx, { status = "all" }) => {
    if (status === "all") {
      return await ctx.db
        .query("requests")
        .withIndex("by_createdAt")
        .order("desc")
        .take(100);
    }
    return await ctx.db
      .query("requests")
      .withIndex("by_status_createdAt", (q) => q.eq("status", status))
      .order("desc")
      .take(100);
  },
});

/** Public on purpose: the board marks requests done. Test data only (CLAUDE.md rule 3). */
export const setStatus = mutation({
  args: { id: v.id("requests"), status: requestStatus },
  returns: v.null(),
  handler: async (ctx, { id, status }) => {
    await ctx.db.patch(id, { status });
    return null;
  },
});
