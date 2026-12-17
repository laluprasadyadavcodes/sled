// I1 to I9 from docs/testing.md, against a running Sled and the real database.
// Start Sled first (npm run dev), then:
//   node --env-file=.env.local scripts/test-api.mjs [http://localhost:3000]
// Creates one throwaway user with a campaign and deletes it at the end.
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

let failures = 0;
const check = (id, ok, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${id}${detail ? `: ${detail}` : ""}`);
};
const must = ({ data, error }, what) => {
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
};
async function post(path, body, raw) {
  const res = await fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "text/plain", Origin: "https://someone-elses-site.example" },
    body: raw ?? JSON.stringify(body),
  });
  return { status: res.status, cors: res.headers.get("access-control-allow-origin"), json: await res.json().catch(() => null) };
}
const count = async (table, col, val) =>
  must(await admin.from(table).select("id", { count: "exact", head: false }).eq(col, val), table).length;

let userId;
try {
  const { user } = must(
    await admin.auth.admin.createUser({ email: `sled-api-${randomUUID().slice(0, 8)}@example.com`, password: randomUUID(), email_confirm: true }),
    "user",
  );
  userId = user.id;
  const camp = must(await admin.from("campaigns").insert({ user_id: userId, name: "API test", url: "https://example.com" }).select().single(), "campaign");
  const other = must(await admin.from("campaigns").insert({ user_id: userId, name: "Other", url: "https://example.com" }).select().single(), "campaign 2");
  const [link, gone] = must(await admin.from("links").insert([
    { campaign_id: camp.id, place: "r/webdev", ref: "webdev-1" },
    { campaign_id: camp.id, place: "r/webdev", ref: "webdev-2", deleted_at: new Date().toISOString() },
  ]).select().order("ref"), "links");
  must(await admin.from("links").insert({ campaign_id: other.id, place: "X", ref: "x-1" }), "other link");

  const v = randomUUID();
  const body = { campaign: camp.id, ref: "webdev-1", visitor: v };

  // I1, I5
  const i1 = await post("/api/visit", body);
  const posted = must(await admin.from("links").select("posted_at").eq("id", link.id).single(), "I5").posted_at;
  check("I1", i1.status === 200 && i1.json?.ok === true && (await count("visits", "link_id", link.id)) === 1);
  check("I5", !!posted);

  // I2
  const i2 = await post("/api/visit", body);
  check("I2", i2.json?.ok === true && (await count("visits", "link_id", link.id)) === 1);

  // I3
  const unknown = await post("/api/visit", { ...body, ref: "nope-1", visitor: randomUUID() });
  const deleted = await post("/api/visit", { ...body, ref: "webdev-2", visitor: randomUUID() });
  const wrongCampaign = await post("/api/visit", { ...body, ref: "x-1", visitor: randomUUID() });
  check("I3", [unknown, deleted, wrongCampaign].every((r) => r.status === 200 && r.json?.ok === false) &&
    (await count("visits", "link_id", gone.id)) === 0);

  // I4
  const broken = await post("/api/visit", null, "{nope");
  const types = await post("/api/visit", { campaign: 1, ref: [], visitor: {} });
  const big = await post("/api/visit", { ...body, pad: "x".repeat(2000) });
  check("I4", [broken, types, big].every((r) => r.status === 400 && r.json?.ok === false),
    [broken, types, big].map((r) => r.status).join(","));

  // I7: signup with no visit
  const stranger = await post("/api/signup", { ...body, visitor: randomUUID() });
  check("I7", stranger.json?.ok === false && (await count("signups", "campaign_id", camp.id)) === 0);

  // I6, I8
  const s1 = await post("/api/signup", body);
  const s2 = await post("/api/signup", body);
  const signups = must(await admin.from("signups").select("link_id").eq("campaign_id", camp.id), "I6");
  check("I6", s1.json?.ok === true && signups[0]?.link_id === link.id);
  check("I8", s2.json?.ok === true && signups.length === 1);

  // I9: CORS on success and error, and OPTIONS
  const pre = await fetch(base + "/api/visit", { method: "OPTIONS", headers: { Origin: "https://x.example", "Access-Control-Request-Method": "POST" } });
  check("I9", [i1, broken, stranger].every((r) => r.cors === "*") && pre.status < 300 &&
    pre.headers.get("access-control-allow-origin") === "*", `OPTIONS ${pre.status}`);
} catch (e) {
  failures++;
  console.log(`ERROR ${e.message}`);
} finally {
  if (userId) await admin.auth.admin.deleteUser(userId);
  console.log("Cleanup: test user and its campaigns deleted");
}
console.log(failures ? `${failures} check(s) failed` : "All I checks passed");
process.exit(failures ? 1 : 0);
