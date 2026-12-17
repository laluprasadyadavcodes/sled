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
