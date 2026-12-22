import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { ViewTracker } from "@/components/video/ViewTracker";
import { GridVideoList } from "@/components/public/layouts/GridVideoList";
import { listRelatedVideos } from "@/lib/videos/queries";

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: video }, related] = await Promise.all([
    supabase.from("videos").select("*").eq("id", id).eq("status", "published")
      .is("deleted_at", null).eq("is_active", true).eq("general_audience_approved", true).maybeSingle(),
    listRelatedVideos(id, 12).catch(() => []),
  ]);
  if (!video) notFound();

  return (
    <main className="shell space-y-8">
      <ViewTracker id={id} />
      <article className="space-y-5">
        <VideoPlayer title={video.title} streamUrl={video.stream_url} embedUrl={video.embed_url} />
        <h1 className="text-2xl font-semibold tracking-tight">{video.title}</h1>
        {video.description && <p className="whitespace-pre-wrap text-zinc-400">{video.description}</p>}
      </article>
      {related.length > 0 && (
        <section className="space-y-3" aria-labelledby="more-like-this">
          <h2 id="more-like-this" className="text-lg font-semibold">More like this</h2>
          <GridVideoList videos={related} className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4" />
        </section>
      )}
    </main>
  );
}
