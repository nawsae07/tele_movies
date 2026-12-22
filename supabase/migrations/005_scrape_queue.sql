-- Queue of discovered listing URLs for micro-batch processing (5 per run).
create table if not exists public.scrape_queue (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  source_url text not null,
  is_processed boolean not null default false,
  processed_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  constraint scrape_queue_source_url_unique unique (source_name, source_url)
);

create index if not exists scrape_queue_unprocessed_idx
  on public.scrape_queue (source_name, is_processed, created_at);

alter table public.scrape_queue enable row level security;

drop policy if exists "admins manage scrape_queue" on public.scrape_queue;
create policy "admins manage scrape_queue" on public.scrape_queue
  for all using (public.is_admin()) with check (public.is_admin());
