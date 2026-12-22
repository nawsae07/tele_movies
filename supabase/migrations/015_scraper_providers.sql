-- Toggleable scrape providers (API + HTML) used by Admin Discover controls.
create table if not exists public.scraper_providers (
  id text primary key,
  display_name text not null,
  kind text not null default 'api',
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint scraper_providers_id_check check (id ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint scraper_providers_kind_check check (kind in ('api', 'html'))
);

create index if not exists scraper_providers_enabled_idx
  on public.scraper_providers (is_enabled, sort_order);

alter table public.scraper_providers enable row level security;

drop policy if exists "admins manage scraper_providers" on public.scraper_providers;
create policy "admins manage scraper_providers" on public.scraper_providers
  for all using (public.is_admin()) with check (public.is_admin());
