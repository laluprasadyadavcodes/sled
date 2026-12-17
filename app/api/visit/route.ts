import { createAdminClient } from "@/lib/supabase/admin";
import { preflight, readBeacon, reply } from "@/lib/ingest";

export function OPTIONS() {
  return preflight();
}

export async function POST(request: Request) {
  const beacon = await readBeacon(request);
  if (!beacon) return reply(false, 400);

  try {
    const db = createAdminClient();
    const { data: link } = await db
      .from("links")
      .select("id, posted_at")
      .eq("campaign_id", beacon.campaign)
      .eq("ref", beacon.ref)
      .is("deleted_at", null)
      .maybeSingle();
    if (!link) return reply(false);

    // One visit per visitor per link: a repeat is ignored, not an error.
    const { error } = await db
      .from("visits")
      .upsert(
        { link_id: link.id, visitor_id: beacon.visitor },
        { onConflict: "link_id,visitor_id", ignoreDuplicates: true },
      );
    if (error) return reply(false, 500);

    // The first visit proves the link was posted.
    if (!link.posted_at) {
      await db
        .from("links")
        .update({ posted_at: new Date().toISOString() })
        .eq("id", link.id)
        .is("posted_at", null);
    }
    return reply(true);
  } catch {
    return reply(false, 500);
  }
}
