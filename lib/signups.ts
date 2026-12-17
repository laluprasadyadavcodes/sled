import { createAdminClient } from "@/lib/supabase/admin";
import type { Beacon } from "@/lib/ingest";

/**
 * Counts a signup for the visitor in `beacon`. Used by POST /api/signup and by
 * Sled's own signup form. "ignored" means no live link or no earlier visit.
 */
export async function recordSignup(beacon: Beacon): Promise<"ok" | "ignored" | "error"> {
  const db = createAdminClient();
  const { data: link } = await db
    .from("links")
    .select("id")
    .eq("campaign_id", beacon.campaign)
    .eq("ref", beacon.ref)
    .is("deleted_at", null)
    .maybeSingle();
  if (!link) return "ignored";

  // A signup only counts for someone who really arrived through this link.
  const { data: visit } = await db
    .from("visits")
    .select("id")
    .eq("link_id", link.id)
    .eq("visitor_id", beacon.visitor)
    .maybeSingle();
  if (!visit) return "ignored";

  // One signup per visitor per campaign.
  const { error } = await db
    .from("signups")
    .upsert(
      { campaign_id: beacon.campaign, link_id: link.id, visitor_id: beacon.visitor },
      { onConflict: "campaign_id,visitor_id", ignoreDuplicates: true },
    );
  return error ? "error" : "ok";
}
