// GitHub and Google send people back here, through Supabase, after they log in.
import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import { parseBeacon } from "@/lib/ingest";
import { takePendingSignup } from "@/lib/pending-signup";
import { SLED_CAMPAIGN_ID } from "@/lib/self-tracking";
import { recordSignup } from "@/lib/signups";
import { createClient } from "@/lib/supabase/server";
import { checkSite } from "@/lib/validate";

const NEW_ACCOUNT_MS = 5 * 60 * 1000;

export async function GET(request: NextRequest) {
  const goTo = (path: string) => NextResponse.redirect(new URL(path, request.nextUrl.origin));
  const pending = await takePendingSignup();

  // No code means they pressed Cancel, or the link was opened by hand.
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return goTo("/login?problem=1");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Auth: could not finish the login:", error.status, error.code);
    return goTo("/login?problem=1");
  }
  // "Sign up" with an account they already have is just a log in.
  if (!isNewAccount(data.user)) return goTo("/app");

  await countOwnSignup(pending.ref, pending.visitor);

  // Without a campaign, /app asks for one.
  const site = checkSite(pending.url);
  if (!site.ok) return goTo("/app");
  const { data: campaign } = await supabase.from("campaigns").insert(site.value).select("id").single();
  return goTo(campaign ? `/app/c/${campaign.id}/setup` : "/app");
}

function isNewAccount(user: User) {
  return Date.now() - Date.parse(user.created_at) < NEW_ACCOUNT_MS;
}

/** Counts this signup for the Sled link the person arrived through. Never blocks the signup. */
async function countOwnSignup(ref: unknown, visitor: unknown) {
  const beacon = parseBeacon(JSON.stringify({ campaign: SLED_CAMPAIGN_ID, ref, visitor }));
  if (!beacon) return;
  try {
    await recordSignup(beacon);
  } catch {
    // Counting must never stop someone from signing up.
  }
}
