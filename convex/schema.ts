import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const requestType = v.union(
  v.literal("room_booking"),
  v.literal("change_cancel"),
  v.literal("callback"),
);
export const language = v.union(v.literal("de"), v.literal("en"));
export const requestStatus = v.union(v.literal("new"), v.literal("done"));
export const callStatus = v.union(
  v.literal("started"),
  v.literal("ended"),
  v.literal("analyzed"),
);

export default defineSchema({
  requests: defineTable({
    callId: v.string(),
    dedupeKey: v.string(), // `${callId}:${type}:${phone}:${arrivalDate ?? ""}`
    reference: v.string(), // "R-" + 4 digits, unique
    type: requestType,
    guestName: v.string(),
    phone: v.string(),
    language,
    summary: v.string(), // one sentence in German, for staff
    urgent: v.boolean(),
    status: requestStatus,
    createdAt: v.number(), // UTC ms
    email: v.optional(v.string()),
    arrivalDate: v.optional(v.string()), // YYYY-MM-DD
    departureDate: v.optional(v.string()),
    nights: v.optional(v.number()),
    guests: v.optional(v.number()),
    roomType: v.optional(v.string()),
    bookingName: v.optional(v.string()),
    changeDetails: v.optional(v.string()),
    topic: v.optional(v.string()),
    preferredTime: v.optional(v.string()),
    notes: v.optional(v.string()),
  })
    .index("by_dedupeKey", ["dedupeKey"])
    .index("by_reference", ["reference"])
    .index("by_createdAt", ["createdAt"])
    .index("by_status_createdAt", ["status", "createdAt"]),

  calls: defineTable({
    callId: v.string(),
    status: callStatus,
    startedAt: v.optional(v.number()),
    endedAt: v.optional(v.number()),
    durationMs: v.optional(v.number()),
    disconnectionReason: v.optional(v.string()),
    transcript: v.optional(v.string()),
    summary: v.optional(v.string()),
    updatedAt: v.number(),
  })
    .index("by_callId", ["callId"])
    .index("by_updatedAt", ["updatedAt"]),

  // One row: whether the AI receptionist takes calls. No row yet = on.
  settings: defineTable({
    aiEnabled: v.boolean(),
    updatedAt: v.number(), // UTC ms
  }),
});
