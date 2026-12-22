-- Categories + many-to-many video links for public filtering.
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint categories_slug_check check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table if not exists public.video_categories (
  video_id uuid not null references public.videos(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (video_id, category_id)
);

create index if not exists video_categories_category_id_idx on public.video_categories (category_id);
create index if not exists video_categories_video_id_idx on public.video_categories (video_id);
create index if not exists categories_sort_order_idx on public.categories (sort_order, name);

alter table public.categories enable row level security;
alter table public.video_categories enable row level security;

drop policy if exists "categories are public" on public.categories;
create policy "categories are public" on public.categories
  for select using (true);

drop policy if exists "admins manage categories" on public.categories;
create policy "admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- Public can read junction rows only for published, non-trashed videos.
drop policy if exists "video categories are public for published videos" on public.video_categories;
create policy "video categories are public for published videos" on public.video_categories
  for select using (
    exists (
      select 1 from public.videos v
      where v.id = video_id
        and v.status = 'published'
        and v.deleted_at is null
    )
  );

drop policy if exists "admins manage video categories" on public.video_categories;
create policy "admins manage video categories" on public.video_categories
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.categories (slug, name, sort_order) values
  ('nature', 'Nature', 10),
  ('science', 'Science', 20),
  ('education', 'Education', 30),
  ('culture', 'Culture', 40),
  ('travel', 'Travel', 50),
  ('animation', 'Animation', 60)
on conflict (slug) do nothing;
