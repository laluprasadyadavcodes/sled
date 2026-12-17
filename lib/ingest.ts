// Shared checks for POST /api/visit and POST /api/signup (docs/architecture.md).
// Visitors have no account, so these endpoints use the secret key and check
// everything themselves. They store no IP address, browser or page address.

const MAX_BYTES = 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REF = /^[a-z0-9-]{1,60}$/;

export type Beacon = { campaign: string; ref: string; visitor: string };

/** Reads and checks the body. Returns null for anything not exactly right. */
export async function readBeacon(request: Request): Promise<Beacon | null> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BYTES) return null;
  let text: string;
  try {
    text = await request.text();
  } catch {
    return null;
  }
  return parseBeacon(text);
}

export function parseBeacon(text: string): Beacon | null {
  if (new TextEncoder().encode(text).length > MAX_BYTES) return null;
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return null;
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const { campaign, ref, visitor } = body as Record<string, unknown>;
  if (typeof campaign !== "string" || !UUID.test(campaign)) return null;
  if (typeof visitor !== "string" || !UUID.test(visitor)) return null;
  if (typeof ref !== "string" || !REF.test(ref)) return null;
  return { campaign: campaign.toLowerCase(), ref, visitor: visitor.toLowerCase() };
}

// Safe because no cookies are used (credentials: 'omit' in sled.js).
export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Cache-Control": "no-store",
};

export function reply(ok: boolean, status = 200) {
  return Response.json({ ok }, { status, headers: CORS_HEADERS });
}

export function preflight() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
