-- Dynamic scraper sources managed from the admin dashboard.
create table if not exists public.scraper_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  display_name text not null,
  base_url text not null,
  listing_url text not null,
  is_enabled boolean not null default false,
  max_detail_pages integer not null default 60 check (max_detail_pages > 0),
  selectors jsonb not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint scraper_sources_name_slug check (name ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint scraper_sources_base_url_https check (base_url like 'https://%'),
  constraint scraper_sources_listing_url_https check (listing_url like 'https://%')
);

create index if not exists scraper_sources_enabled_idx on public.scraper_sources (is_enabled);

alter table public.scraper_sources enable row level security;

create policy "admins manage scraper_sources" on public.scraper_sources
  for all using (public.is_admin()) with check (public.is_admin());
