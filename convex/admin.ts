import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

/** Wipes all test data after the demo. Internal: run it from the Convex dashboard only. */
export const clearTestData = internalMutation({
  args: {},
  returns: v.object({ requests: v.number(), calls: v.number() }),
  handler: async (ctx) => {
    let requests = 0;
    for await (const row of ctx.db.query("requests")) {
      await ctx.db.delete(row._id);
      requests++;
    }
    let calls = 0;
    for await (const row of ctx.db.query("calls")) {
      await ctx.db.delete(row._id);
      calls++;
    }
    return { requests, calls };
  },
});
