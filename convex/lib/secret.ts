// Convex functions are public by default. Writes from the agent pass this
// shared secret, which only our Next.js server knows (CLAUDE.md rule 3).
export function assertServerSecret(secret: string): void {
  const expected = process.env.CONVEX_SERVER_SECRET;
  if (!expected) {
    throw new Error("CONVEX_SERVER_SECRET is not set in the Convex environment.");
  }
  if (secret !== expected) {
    throw new Error("Invalid server secret.");
  }
}
