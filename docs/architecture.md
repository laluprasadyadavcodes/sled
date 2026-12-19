# Sled: architecture

Last updated: 17 December 2026

## Stack

| Part | Choice | Why |
|---|---|---|
| App and API | Next.js (App Router), TypeScript | One project for pages and endpoints |
| Styling | Tailwind CSS, with shadcn/ui for forms and tables | Little custom code |
| Database | Supabase Postgres | Counting is simple SQL |
| Login | Supabase Auth with GitHub and Google | They have already checked the email, so Sled sends none. Set up in `auth-setup.md`. Older accounts can still use their password |
| Tracking script | One plain JavaScript file | It runs on other people's sites, so it must stay tiny |
| Hosting | Vercel | Push to GitHub and it deploys |
| Landing motion | CSS, the View Transitions API and small components | No animation library needed |

Use current stable versions and write them in `logs.md` on install. Do not add Redis, Kafka, ClickHouse, Docker or a separate backend.

### Two things that changed recently

Checked on 17 December 2026. Many tutorials are out of date on both.

1. **Supabase keys.** Use the **publishable** key (`sb_publishable_...`) in the browser and the **secret** key (`sb_secret_...`) on the server. The older `anon` and `service_role` keys are being retired. [Supabase docs](https://supabase.com/docs/guides/getting-started/api-keys)
2. **Next.js 16** renamed `middleware.ts` to `proxy.ts`. Supabase login needs this file to refresh sessions. On the server, check the user with `supabase.auth.getClaims()`, not `getSession()`. [Supabase guide for Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs)

## How the parts connect

```
Developer's site                         Sled (Vercel)                 Supabase
----------------                         -------------                 --------
myapp.com/?ref=webdev-1
  sled.js  ---- POST /api/visit  ------> check campaign + ref -------> visits
  sled.signup() - POST /api/signup ----> check campaign + ref -------> signups

Developer's browser
  dashboard pages <--------------------- server components <---------- place_stats
                                         (signed-in user, RLS on)
```

There are two separate ways into the database. Keep them apart.

- **Dashboard:** uses the signed-in user's session and the publishable key. Row Level Security (database rules that limit each user to their own rows) does the protecting.
- **Tracking endpoints:** use the secret key, on the server only. Visitors have no account, so these endpoints do their own checks.

## Folders

```
app/
  page.tsx                    landing page
  login/page.tsx              email and password log in
  signup/page.tsx             make an account
  login/actions.ts            send people to GitHub or Google, password log in (server)
  app/page.tsx                list of campaigns
  app/new/page.tsx            create campaign
  app/c/[id]/page.tsx         dashboard for one campaign
  app/c/[id]/setup/page.tsx   script tag and signup code to copy
  api/visit/route.ts
  api/signup/route.ts
lib/
  supabase/client.ts          browser client
  supabase/server.ts          signed-in server client
  supabase/proxy.ts           session refresh
  supabase/admin.ts           secret key client, starts with: import 'server-only'
  refs.ts                     turns a place into a ref
  ingest.ts                   shared checks for both endpoints
public/sled.js                tracking script
supabase/migrations/          SQL files
docs/                         these six files
proxy.ts
```

## Environment variables

| Name | Where it is used | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | No |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server | No |
| `SUPABASE_SECRET_KEY` | `lib/supabase/admin.ts` only | **Yes** |
| `NEXT_PUBLIC_APP_URL` | Login redirect and the script tag shown to users | No |

Anything starting with `NEXT_PUBLIC_` is visible to everyone. Never use that prefix for the secret key. `.env.local` must be in `.gitignore`.

## Database

Save as the first migration. This SQL was run against Postgres (PGlite) with a stand-in for Supabase's `auth.users` and `auth.uid()`. Run it again on the real project in T1.2.

```sql
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  url text not null check (url ~* '^https?://'),
  created_at timestamptz not null default now()
);

create table public.links (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  place text not null check (char_length(btrim(place)) between 1 and 80),
  place_key text generated always as (lower(btrim(place))) stored,
  ref text not null check (ref ~ '^[a-z0-9-]{1,60}$'),
  posted_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (campaign_id, ref),
  unique (id, campaign_id)
);

create table public.visits (
  id bigint generated always as identity primary key,
  link_id uuid not null references public.links(id) on delete cascade,
  visitor_id uuid not null,
  created_at timestamptz not null default now(),
  unique (link_id, visitor_id)
);

create table public.signups (
  id bigint generated always as identity primary key,
  campaign_id uuid not null,
  link_id uuid not null,
  visitor_id uuid not null,
  created_at timestamptz not null default now(),
  unique (campaign_id, visitor_id),
  foreign key (link_id, campaign_id) references public.links(id, campaign_id) on delete cascade
);

create index campaigns_user_idx on public.campaigns(user_id);
create index signups_link_idx on public.signups(link_id);

alter table public.campaigns enable row level security;
alter table public.links enable row level security;
alter table public.visits enable row level security;
alter table public.signups enable row level security;

create policy "own campaigns" on public.campaigns for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "links of own campaigns" on public.links for all to authenticated
  using (exists (select 1 from public.campaigns c where c.id = campaign_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.campaigns c where c.id = campaign_id and c.user_id = (select auth.uid())));

create policy "read visits of own links" on public.visits for select to authenticated
  using (exists (select 1 from public.links l join public.campaigns c on c.id = l.campaign_id
    where l.id = link_id and c.user_id = (select auth.uid())));

create policy "read signups of own campaigns" on public.signups for select to authenticated
  using (exists (select 1 from public.campaigns c where c.id = campaign_id and c.user_id = (select auth.uid())));

revoke all on public.campaigns, public.links, public.visits, public.signups from anon, authenticated;
grant select, insert, update, delete on public.campaigns, public.links to authenticated;
grant select on public.visits, public.signups to authenticated;
grant all on public.campaigns, public.links, public.visits, public.signups to service_role;
grant usage, select on all sequences in schema public to service_role;

create view public.place_stats with (security_invoker = true) as
select l.campaign_id,
       l.place_key,
       min(l.place) as place,
       count(*) filter (where l.posted_at is not null) as posts,
       coalesce(sum(v.n), 0)::bigint as visits,
       coalesce(sum(s.n), 0)::bigint as signups
from public.links l
left join lateral (select count(*) n from public.visits where link_id = l.id) v on true
left join lateral (select count(*) n from public.signups where link_id = l.id) s on true
where l.deleted_at is null
group by l.campaign_id, l.place_key;

revoke all on public.place_stats from anon, authenticated;
grant select on public.place_stats to authenticated;
```

### Why it is built this way

- **Deleting a link only hides it** (`deleted_at`). The old link is still out on the web. If its `ref` were reused, its visits would be credited to the wrong post. Deleting a campaign really deletes everything in it.
- **`place_key`** groups `r/webdev` and `R/WebDev ` as one place. Trim the place name before saving it, so it also displays cleanly.
- **A visitor counts once per link.** Refreshing the page adds nothing.
- **A visitor signs up once per campaign.** Credit goes to the last valid link they clicked before signing up.
- **`place_stats`** uses `security_invoker`, so the database rules still apply when reading the view. Without it, users could see each other's numbers.

## Making a ref

1. Lower-case the place, remove a leading `r/`, `@` or `#`, and turn every other run of characters that are not `a-z` or `0-9` into one `-`. Trim dashes and cut to 40 characters. If nothing is left, use `post`.
2. Add `-1`, `-2` and so on. Use one more than the highest number already used for that name in the campaign, **including deleted links**.
3. If the insert fails because the ref exists, add one and try again, up to five times.

`r/webdev` becomes `webdev-1`, then `webdev-2`. `Discord server A` becomes `discord-server-a-1`.

Build the link with the `URL` class so existing query values and `#` parts survive: `https://myapp.com/?plan=pro` becomes `https://myapp.com/?plan=pro&ref=webdev-1`.

## Link states

| State | Meaning | How it gets there |
|---|---|---|
| Not posted | Link made, post not confirmed | Default |
| Posted | Counts as a post | User presses "I posted it", or the first visit arrives |
| Deleted | Hidden, not counted | User deletes it |

A posted link with no visits is useful information, not an error.

## Tracking endpoints

Both accept the same body, sent as `text/plain` but containing JSON:

```json
{ "campaign": "<uuid>", "ref": "webdev-1", "visitor": "<uuid>" }
```

| | `POST /api/visit` | `POST /api/signup` |
|---|---|---|
| 1 | Reject bodies over 1 KB or with invalid values: `400 {"ok":false}` | Same |
| 2 | Find the link by campaign and ref, not deleted. None: `200 {"ok":false}` | Same |
| 3 | Insert the visit, ignoring duplicates | Check that this visitor has a visit on this link. None: `200 {"ok":false}` |
| 4 | If `posted_at` is empty, set it to now | Insert the signup, ignoring duplicates |
| 5 | `200 {"ok":true}` | `200 {"ok":true}` |

- Send `Access-Control-Allow-Origin: *` on every response, errors included. It is safe here because no cookies are used. Also answer `OPTIONS`.
- Do not store IP addresses, browser details or page addresses.
- Return nothing about the campaign beyond `ok`.
- These endpoints are public, so someone could send fake data. The checks above are enough for the MVP. Add rate limiting before a public launch (T8.1).

## Tracking script

Save as `public/sled.js`. Tested in a simulated browser for a first visit, a later signup, an unknown `ref` and no `ref`.

```js
(function () {
  var el = document.currentScript;
  var campaign = el && el.getAttribute('data-campaign');
  if (!campaign || window.sled) return;
  var api = new URL(el.src).origin;
  var memory = {};

  function get(key) {
    try { return localStorage.getItem(key) || memory[key]; } catch (e) { return memory[key]; }
  }
  function set(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, value); } catch (e) {}
  }
  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    return Array.from(b, function (x, i) {
      return ([4, 6, 8, 10].indexOf(i) > -1 ? '-' : '') + (x + 256).toString(16).slice(1);
    }).join('');
  }
  // text/plain keeps this a "simple" request, so the browser skips the CORS preflight
  function send(path, ref) {
    return fetch(api + path, {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ campaign: campaign, ref: ref, visitor: visitor })
    }).then(function (r) { return r.ok ? r.json() : { ok: false }; })
      .catch(function () { return { ok: false }; });
  }

  var refKey = 'sled_ref_' + campaign;
  var visitor = get('sled_visitor') || uuid();
  var ref = new URLSearchParams(location.search).get('ref');
  var ready = Promise.resolve();

  if (ref) {
    ready = send('/api/visit', ref).then(function (res) {
      // Only keep a ref the server knows. Other sites add their own ?ref= values.
      if (res.ok) { set('sled_visitor', visitor); set(refKey, ref); }
    });
  }

  window.sled = {
    signup: function () {
      return ready.then(function () {
        var saved = get(refKey);
        return saved ? send('/api/signup', saved) : { ok: false };
      });
    }
  };
})();
```

What the developer adds to every page:

```html
<script defer src="https://YOUR-SLED-URL/sled.js" data-campaign="CAMPAIGN-ID"></script>
```

After a signup succeeds:

```js
if (window.sled) await window.sled.signup();
```

The `if` matters: ad blockers may stop the script, and a missing script must never break someone's signup.

### Known limits

State these honestly in the product's help text.

- It knows which link was used, not where the person was. A copied link still counts for its original place.
- Someone who sees a post and later types the address is not counted.
- Someone who clicks on a phone and signs up on a laptop is not matched.
- Landing on `www.myapp.com` and signing up on `app.myapp.com` is not matched, because browsers keep storage separate for each.
- Login through Google or GitHub works only if the visitor returns to the same site and `signup()` runs there.
- Ad blockers, private windows and cleared storage lose some visitors.

## Privacy

The script saves a random visitor ID and the last valid `ref` in `localStorage`, and only after a valid Sled link is opened. No names, emails or IP addresses are stored by the app. Hosting providers may keep their own logs.

Even so, storing an ID on someone's device can need consent in some countries, including in the EU and UK. This is not legal advice. Before a public launch, publish a privacy page and tell customers they may need to mention Sled in their own notice.

## Costs

The free tiers should be enough for an MVP. Check the current limits and terms of Vercel and Supabase before launch, and above all before charging money: some free plans do not allow commercial use or pause inactive projects.
