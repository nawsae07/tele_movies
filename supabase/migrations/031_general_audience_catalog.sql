-- A reviewed, manually curated catalog is the only public catalog.
alter table public.videos
  add column if not exists general_audience_approved boolean not null default false;

drop policy if exists "published videos are public" on public.videos;
create policy "published videos are public" on public.videos for select
  using (
    status = 'published' and deleted_at is null and is_active
    and source_name = 'manual' and general_audience_approved
  );

drop policy if exists "video categories are public for published videos" on public.video_categories;
create policy "video categories are public for published videos" on public.video_categories
  for select using (exists (
    select 1 from public.videos v
    where v.id = video_id and v.status = 'published' and v.deleted_at is null
      and v.is_active and v.source_name = 'manual' and v.general_audience_approved
  ));

-- Public RPCs must honor the same row-level permissions as the catalog.
alter function public.list_categories_with_counts() security invoker;
alter function public.list_related_videos(uuid, integer) security invoker;

create or replace function public.bump_video_views(video_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.videos
  set views = views + 1, updated_at = now()
  where id = video_id and status = 'published' and deleted_at is null and is_active
    and source_name = 'manual' and general_audience_approved;
$$;

-- Inactive legacy settings cannot provide public embeds or external ad code.
update public.scraper_sources set is_enabled = false;
update public.scraper_providers set is_enabled = false;
drop policy if exists "enabled ad slots are public" on public.ad_slots;
