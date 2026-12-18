"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/data";
import { addRefToUrl, createRef } from "@/lib/refs";
import { checkCampaign, checkPlace, isUuid, type CampaignErrors } from "@/lib/validate";

const UNIQUE_VIOLATION = "23505";

export type CampaignFormState = {
  errors?: CampaignErrors & { form?: string };
  values?: { name: string; url: string };
};

export async function createCampaign(
  _prev: CampaignFormState,
  form: FormData,
): Promise<CampaignFormState> {
  const name = form.get("name");
  const url = form.get("url");
  const checked = checkCampaign(name, url);
  const values = { name: String(name ?? ""), url: String(url ?? "") };
  if (!checked.ok) return { errors: checked.errors, values };

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("campaigns")
    .insert(checked.value)
    .select("id")
    .single();
  if (error) {
    return { errors: { form: "The campaign was not saved. Please try again." }, values };
  }
  // The code comes first: nothing is counted until it is on the site.
  redirect(`/app/c/${data.id}/setup`);
}

export type NewPostResult =
  | { ok: true; link: string; ref: string }
  | { ok: false; error: string };

export async function createPost(campaignId: string, rawPlace: string): Promise<NewPostResult> {
  const checked = checkPlace(rawPlace);
  if (!checked.ok) return checked;
  if (!isUuid(campaignId)) return { ok: false, error: "This campaign was not found." };

  const { supabase } = await requireUser();
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("url")
    .eq("id", campaignId)
    .maybeSingle();
  if (!campaign) return { ok: false, error: "This campaign was not found." };

  // Every ref ever used in the campaign, deleted links included, so an old
  // link that is still out on the web never gets a new owner.
  const { data: used, error: usedError } = await supabase
    .from("links")
    .select("ref")
    .eq("campaign_id", campaignId);
  if (usedError) return { ok: false, error: "The link was not made. Please try again." };

  try {
    const ref = await createRef(
      checked.place,
      used.map((l) => l.ref),
      async (candidate) => {
        const { error } = await supabase
          .from("links")
          .insert({ campaign_id: campaignId, place: checked.place, ref: candidate });
        if (!error) return "ok";
        if (error.code === UNIQUE_VIOLATION) return "taken";
        throw new Error(error.message);
      },
    );
    refresh();
    return { ok: true, ref, link: addRefToUrl(campaign.url, ref) };
  } catch {
    return { ok: false, error: "The link was not made. Please try again." };
  }
}

export async function markPosted(linkId: string) {
  if (!isUuid(linkId)) return;
  const { supabase } = await requireUser();
  await supabase
    .from("links")
    .update({ posted_at: new Date().toISOString() })
    .eq("id", linkId)
    .is("posted_at", null);
  refresh();
}

export async function deleteLink(linkId: string) {
  if (!isUuid(linkId)) return;
  const { supabase } = await requireUser();
  // Only hidden: the ref stays taken, and later visits to it are ignored.
  await supabase
    .from("links")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", linkId);
  refresh();
}

export async function deleteCampaign(campaignId: string, typedName: string) {
  if (!isUuid(campaignId)) return { ok: false as const, error: "This campaign was not found." };
  const { supabase } = await requireUser();
  const { data: campaign } = await supabase
    .from("campaigns")
    .select("name")
    .eq("id", campaignId)
    .maybeSingle();
  if (!campaign) return { ok: false as const, error: "This campaign was not found." };
  if (typedName.trim() !== campaign.name) {
    return { ok: false as const, error: "The name does not match. Nothing was deleted." };
  }
  const { error } = await supabase.from("campaigns").delete().eq("id", campaignId);
  if (error) return { ok: false as const, error: "Nothing was deleted. Please try again." };
  redirect("/app");
}
