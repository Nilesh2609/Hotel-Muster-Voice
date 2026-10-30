import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/** Whether the AI receptionist answers calls. Defaults to on until someone switches it. */
export const get = query({
  args: {},
  returns: v.object({ aiEnabled: v.boolean(), updatedAt: v.union(v.number(), v.null()) }),
  handler: async (ctx) => {
    const row = await ctx.db.query("settings").first();
    return { aiEnabled: row?.aiEnabled ?? true, updatedAt: row?.updatedAt ?? null };
  },
});

/** Public on purpose, like requests.setStatus: the dashboard flips it. No login in the prototype. */
export const setAiEnabled = mutation({
  args: { aiEnabled: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { aiEnabled }) => {
    const row = await ctx.db.query("settings").first();
    if (row) await ctx.db.patch(row._id, { aiEnabled, updatedAt: Date.now() });
    else await ctx.db.insert("settings", { aiEnabled, updatedAt: Date.now() });
    return null;
  },
});
