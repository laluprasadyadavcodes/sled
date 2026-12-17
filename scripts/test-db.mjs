// D1 to D6 from docs/testing.md, against the real Supabase project.
// Creates two throwaway users (Asha and Ben), runs the checks, then deletes
// both users, which also deletes everything they made.
//
// Run with Node 22 or newer:
//   node --env-file=.env.local scripts/test-db.mjs
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !publishable || !secret) {
  console.error("Missing Supabase variables in .env.local");
  process.exit(1);
}

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, secret, noSession);
const anon = createClient(url, publishable, noSession);

let failures = 0;
function check(id, ok, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id}${detail ? `: ${detail}` : ""}`);
}
function must({ data, error }, what) {
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
}

const userIds = [];
async function makeUser(name) {
  const email = `sled-test-${name}-${randomUUID().slice(0, 8)}@example.com`;
  const password = randomUUID(); // never stored or printed
  const { user } = must(
    await admin.auth.admin.createUser({ email, password, email_confirm: true }),
    `create ${name}`,
  );
  userIds.push(user.id);
  const client = createClient(url, publishable, noSession);
  must(await client.auth.signInWithPassword({ email, password }), `sign in ${name}`);
  return client;
}

try {
  const asha = await makeUser("asha");
  const ben = await makeUser("ben");

  // Asha's campaign: one place typed two ways, both posted.
  const camp = must(
    await asha.from("campaigns").insert({ name: "Asha launch", url: "https://asha.example.com" }).select().single(),
    "Asha campaign",
  );
  const now = new Date().toISOString();
  const [l1, l2] = must(
    await asha.from("links").insert([
      { campaign_id: camp.id, place: "r/webdev", ref: "webdev-1", posted_at: now },
      { campaign_id: camp.id, place: " R/WebDev", ref: "webdev-2", posted_at: now },
    ]).select().order("ref"),
    "Asha links",
  );

  // 3 visits and 2 signups between the two links, added the way the
  // tracking endpoints will add them: with the secret key.
  const [v1, v2, v3] = [randomUUID(), randomUUID(), randomUUID()];
  must(await admin.from("visits").insert([
    { link_id: l1.id, visitor_id: v1 },
    { link_id: l1.id, visitor_id: v2 },
    { link_id: l2.id, visitor_id: v3 },
  ]), "visits");
  must(await admin.from("signups").insert([
    { campaign_id: camp.id, link_id: l1.id, visitor_id: v1 },
    { campaign_id: camp.id, link_id: l2.id, visitor_id: v3 },
  ]), "signups");

  // D6: one row, 2 posts, 3 visits, 2 signups.
  const stats = must(await asha.from("place_stats").select("*").eq("campaign_id", camp.id), "D6 read");
  const row = stats[0];
  check("D6", stats.length === 1 && row.place_key === "r/webdev" &&
    Number(row.posts) === 2 && Number(row.visits) === 3 && Number(row.signups) === 2,
    JSON.stringify(stats.map(({ place_key, posts, visits, signups }) => ({ place_key, posts, visits, signups }))));

  // D1: Ben cannot read, change or delete any of Asha's rows.
  const reads = await Promise.all([
    ben.from("campaigns").select("id").eq("id", camp.id),
    ben.from("links").select("id").eq("campaign_id", camp.id),
    ben.from("visits").select("id").in("link_id", [l1.id, l2.id]),
    ben.from("signups").select("id").eq("campaign_id", camp.id),
  ]);
  check("D1 read", reads.every((r) => !r.error && r.data.length === 0),
    reads.map((r) => r.error?.message ?? r.data.length).join(", "));

  const upd = await ben.from("campaigns").update({ name: "hacked" }).eq("id", camp.id).select();
  const updLink = await ben.from("links").update({ place: "hacked" }).eq("id", l1.id).select();
  const del = await ben.from("campaigns").delete().eq("id", camp.id).select();
  const delLink = await ben.from("links").delete().eq("id", l2.id).select();
  const delVisit = await ben.from("visits").delete().eq("link_id", l1.id).select();
  const delSignup = await ben.from("signups").delete().eq("campaign_id", camp.id).select();
  const after = must(await admin.from("campaigns").select("name").eq("id", camp.id), "D1 after");
  const linksAfter = must(await admin.from("links").select("place").eq("campaign_id", camp.id), "D1 links after");
  const visitsAfter = must(await admin.from("visits").select("id").in("link_id", [l1.id, l2.id]), "D1 visits after");
  const signupsAfter = must(await admin.from("signups").select("id").eq("campaign_id", camp.id), "D1 signups after");
  const changedNothing = [upd, updLink, del, delLink].every((r) => r.error || r.data.length === 0);
  check("D1 change/delete",
    changedNothing && after[0]?.name === "Asha launch" && linksAfter.length === 2 &&
    !linksAfter.some((l) => l.place === "hacked") && visitsAfter.length === 3 && signupsAfter.length === 2,
    `visits delete: ${delVisit.error ? "refused" : "allowed?"}, signups delete: ${delSignup.error ? "refused" : "allowed?"}`);

  // D2: Ben adds a link to Asha's campaign.
  const d2 = await ben.from("links").insert({ campaign_id: camp.id, place: "x", ref: "x-1" });
  check("D2", !!d2.error, d2.error?.message ?? "insert was allowed");

  // D3: Ben's place_stats has only his own rows.
  const bcamp = must(
    await ben.from("campaigns").insert({ name: "Ben launch", url: "https://ben.example.com" }).select().single(),
    "Ben campaign",
  );
  must(await ben.from("links").insert({ campaign_id: bcamp.id, place: "Discord", ref: "discord-1" }), "Ben link");
  const bstats = must(await ben.from("place_stats").select("campaign_id"), "D3 read");
  check("D3", bstats.length > 0 && bstats.every((r) => r.campaign_id === bcamp.id), `${bstats.length} row(s)`);

  // D4: not signed in, publishable key: every table and the view refused.
  const anonReads = await Promise.all(
    ["campaigns", "links", "visits", "signups", "place_stats"].map((t) => anon.from(t).select("*").limit(1)),
  );
  check("D4", anonReads.every((r) => !!r.error),
    anonReads.map((r) => r.error ? "refused" : `allowed (${r.data.length} rows)`).join(", "));

  // D5: a signed-in user adds a visit or a signup directly.
  const d5v = await asha.from("visits").insert({ link_id: l1.id, visitor_id: randomUUID() });
  const d5s = await asha.from("signups").insert({ campaign_id: camp.id, link_id: l1.id, visitor_id: v2 });
  check("D5", !!d5v.error && !!d5s.error,
    `visit: ${d5v.error ? "refused" : "allowed"}, signup: ${d5s.error ? "refused" : "allowed"}`);
} catch (e) {
  failures++;
  console.log(`ERROR ${e.message}`);
} finally {
  for (const id of userIds) {
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) console.log(`CLEANUP FAILED for a test user: ${error.message}`);
  }
  console.log(`Cleanup: ${userIds.length} test user(s) deleted, with their data`);
}

console.log(failures ? `${failures} check(s) failed` : "All D checks passed");
process.exit(failures ? 1 : 0);
