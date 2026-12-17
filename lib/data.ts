// Reads for the signed-in user. Row Level Security limits every query
// to the user's own rows, so another user's campaign reads as "not found".
import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/validate";

export type Campaign = { id: string; name: string; url: string; created_at: string };
export type LinkRow = {
  id: string;
  place: string;
  place_key: string;
  ref: string;
  posted_at: string | null;
  created_at: string;
  visits: number;
  signups: number;
};

/** A server client for a signed-in user. Sends others to the login page. */
export async function requireUser() {
  // getClaims() checks the token's expiry with Date.now(). io() tells Next.js
  // this runs per request, not in the prerendered shell.
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  return { supabase, claims: data.claims };
}

export async function listCampaigns() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("campaigns")
    .select("id, name, url, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as Campaign[];
}

export async function getCampaign(id: string) {
  if (!isUuid(id)) return null;
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("campaigns")
    .select("id, name, url, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Campaign | null;
}

export async function getDashboard(campaignId: string) {
  const { supabase } = await requireUser();
  const [stats, links] = await Promise.all([
    supabase
      .from("place_stats")
      .select("place_key, place, posts, visits, signups")
      .eq("campaign_id", campaignId),
    supabase
      .from("links")
      .select("id, place, place_key, ref, posted_at, created_at, visits(count), signups(count)")
      .eq("campaign_id", campaignId)
      .is("deleted_at", null)
      .order("created_at", { ascending: true }),
  ]);
  if (stats.error) throw new Error(stats.error.message);
  if (links.error) throw new Error(links.error.message);

  type Raw = Omit<LinkRow, "visits" | "signups"> & {
    visits: { count: number }[];
    signups: { count: number }[];
  };
  return {
    places: stats.data.map((r) => ({
      ...r,
      posts: Number(r.posts),
      visits: Number(r.visits),
      signups: Number(r.signups),
    })),
    links: (links.data as Raw[]).map((l) => ({
      ...l,
      visits: l.visits[0]?.count ?? 0,
      signups: l.signups[0]?.count ?? 0,
    })) as LinkRow[],
  };
}
