import Retell from "retell-sdk";

/**
 * True if the request really comes from Retell: an HMAC of the raw body,
 * signed with our API key, in the `X-Retell-Signature` header (CLAUDE.md rule 2).
 */
export async function verifyRetellRequest(
  rawBody: string,
  signatureHeader: string | null,
): Promise<boolean> {
  // Local curl tests only; NODE_ENV is "production" on Vercel, so this never applies there.
  if (
    process.env.NODE_ENV === "development" &&
    process.env.RETELL_SKIP_VERIFY === "true"
  ) {
    return true;
  }

  // Trim: a key pasted into the Vercel dashboard can pick up stray whitespace.
  const apiKey = process.env.RETELL_API_KEY?.trim();
  if (!apiKey) {
    console.error("RETELL_API_KEY is not set; rejecting Retell request.");
    return false;
  }
  if (!signatureHeader) {
    console.warn("Retell signature rejected: no X-Retell-Signature header.");
    return false;
  }

  let valid = false;
  try {
    valid = await Retell.verify(rawBody, apiKey, signatureHeader);
  } catch {
    valid = false;
  }
  if (!valid) logRejection(signatureHeader, apiKey);
  return valid;
}

// Says why a signature failed, without logging the key or the signature itself.
function logRejection(signature: string, apiKey: string) {
  const match = /^v=(\d+),d=([0-9a-f]+)$/i.exec(signature);
  console.warn("Retell signature rejected", {
    format: match ? "v=…,d=…" : `unexpected (${signature.length} chars)`,
    clockSkewSeconds: match ? Math.round((Date.now() - Number(match[1])) / 1000) : null,
    keyLength: apiKey.length,
    keyLooksLikeApiKey: apiKey.startsWith("key_"),
  });
}
