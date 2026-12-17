import { preflight, readBeacon, reply } from "@/lib/ingest";
import { recordSignup } from "@/lib/signups";

export function OPTIONS() {
  return preflight();
}

export async function POST(request: Request) {
  const beacon = await readBeacon(request);
  if (!beacon) return reply(false, 400);

  try {
    const result = await recordSignup(beacon);
    if (result === "error") return reply(false, 500);
    return reply(result === "ok");
  } catch {
    return reply(false, 500);
  }
}
