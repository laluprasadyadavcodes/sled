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
      .select("id")
      .eq("campaign_id", beacon.campaign)
      .eq("ref", beacon.ref)
      .is("deleted_at", null)
      .maybeSingle();
    if (!link) return reply(false);

    // A signup only counts for someone who really arrived through this link.
    const { data: visit } = await db
      .from("visits")
      .select("id")
      .eq("link_id", link.id)
      .eq("visitor_id", beacon.visitor)
      .maybeSingle();
    if (!visit) return reply(false);

    // One signup per visitor per campaign.
    const { error } = await db
      .from("signups")
      .upsert(
        { campaign_id: beacon.campaign, link_id: link.id, visitor_id: beacon.visitor },
        { onConflict: "campaign_id,visitor_id", ignoreDuplicates: true },
      );
    if (error) return reply(false, 500);
    return reply(true);
  } catch {
    return reply(false, 500);
  }
}
