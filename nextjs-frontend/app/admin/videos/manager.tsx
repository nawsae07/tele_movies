"use client";

import { useEffect, useState } from "react";
import { Pencil, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ListControls } from "@/components/admin/ListControls";
import { videoSchema } from "@/lib/validation/curatedVideo";

type Category = { id: string; slug: string; name: string; sort_order: number };

type Video = {
  id: string;
  title: string;
  description?: string | null;
  source_url: string;
  stream_url?: string | null;
  embed_url?: string | null;
  thumbnail_url?: string | null;
  created_at: string;
  category_ids?: string[];
  general_audience_approved?: boolean;
};

type Form = Partial<Video> & { category_ids?: string[] };

const PAGE_SIZE = 10;

const empty: Form = {
  title: "",
  description: "",
  source_url: "",
  stream_url: "",
  embed_url: "",
  thumbnail_url: "",
  category_ids: [],
  general_audience_approved: false,
};

export default function VideosManager() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<Form>(empty);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { confirm, dialog } = useConfirmDialog();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const load = async (options?: { page?: number; q?: string }) => {
    const nextPage = options?.page ?? page;
    const nextQ = options?.q ?? debouncedQuery;
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        pageSize: String(PAGE_SIZE),
      });
      if (nextQ) params.set("q", nextQ);
      const response = await fetch(`/api/admin/videos?${params}`);
      const data = await response.json();
      if (!response.ok || (data.error && !data.data)) {
        const message = String(data.error || `Request failed (${response.status})`);
        setLoadError(message);
        toast.error(message);
        setVideos([]);
        return;
      }
      setLoadError(null);
      setVideos(data.data ?? []);
      setCategories(data.categories ?? []);
      setTotal(Number(data.total ?? 0));
      setTotalPages(Math.max(1, Number(data.totalPages ?? 1)));
      if (typeof data.page === "number") setPage(data.page);
    } catch (error) {
      const message =
        error instanceof Error
          ? `Backend API disconnected or Database offline (${error.message})`
          : "Backend API disconnected or Database offline";
      setLoadError(message);
      toast.error(message);
      setVideos([]);
    }
  };

  useEffect(() => {
    void load({ page, q: debouncedQuery });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload on server page/search only
  }, [page, debouncedQuery]);

  const set = (field: keyof Form, value: string) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const toggleCategory = (id: string) => {
    setForm((previous) => {
      const current = previous.category_ids ?? [];
      return {
        ...previous,
        category_ids: current.includes(id) ? current.filter((c) => c !== id) : [...current, id],
      };
    });
  };

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaveError(null);
    const parsed = videoSchema.safeParse({ ...form, category_ids: form.category_ids ?? [] });
    if (!parsed.success) {
      setSaveError(parsed.error.issues.map((issue) => issue.message).join(" "));
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();
      if (!response.ok || data.error) {
        setSaveError(typeof data.error === "string" ? data.error : "Video validation failed. Check the source and playback URLs.");
        return;
      }
      toast.success(form.id ? "Video updated." : "Video published.");
      setForm(empty);
      void load({ page, q: debouncedQuery });
    } catch {
      setSaveError("Could not reach the publishing service. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function moveToTrash(video: Video) {
    const ok = await confirm({
      title: "Move to Trash?",
      description: `“${video.title}” will disappear from the public site until restored.`,
      confirmLabel: "Move to Trash",
    });
    if (!ok) return;

    setBusyId(video.id);
    try {
      const response = await fetch(`/api/admin/videos/${video.id}/trash`, { method: "PATCH" });
      const data = await response.json();
      if (!response.ok || data.error) {
        toast.error(data.error ? String(data.error) : "Failed to move to trash.");
        return;
      }
      toast.success(`Moved “${video.title}” to Trash.`);
      if (form.id === video.id) setForm(empty);
      void load({ page, q: debouncedQuery });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="admin-page">
      {dialog}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="admin-page-intro">
          Publish reviewed, licensed videos and assign categories. Review all content before publishing.
        </p>
      </div>

      {loadError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-100">
          <p className="font-semibold text-rose-200">Backend API disconnected or Database offline</p>
          <p className="mt-1 text-rose-100/90">{loadError}</p>
          <button type="button" className="admin-btn-secondary mt-3" onClick={() => void load()}>
            Retry
          </button>
        </div>
      )}

      <form onSubmit={save} className="admin-card grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-zinc-100">
            {form.id ? "Edit video" : "Publish video"}
          </h2>
          <button type="submit" className="admin-btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? "Saving…" : form.id ? "Update" : "Publish"}
          </button>
        </div>
        {saveError && (
          <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-sm text-rose-100">
            {saveError}
          </p>
        )}
        <p className="text-sm text-zinc-400">
          Use a licensed general-audience video from YouTube, Wikimedia Commons, NASA, W3C media or your project's public Supabase Storage. Provide at least one approved playback URL.
        </p>

        <label className="admin-label">
          <span>Title</span>
          <input
            className="admin-input"
            value={form.title ?? ""}
            onChange={(e) => set("title", e.target.value)}
            placeholder="Video title"
            required
          />
        </label>
        <label className="admin-label">
          <span>Description</span>
          <textarea
            className="admin-textarea"
            value={form.description ?? ""}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Optional description"
          />
        </label>
        <label className="admin-label">
          <span>Authorized source URL</span>
          <input
            className="admin-input"
            value={form.source_url ?? ""}
            onChange={(e) => set("source_url", e.target.value)}
            placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
            required
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="admin-label">
            <span>Stream URL</span>
            <input
              className="admin-input"
              value={form.stream_url ?? ""}
              onChange={(e) => set("stream_url", e.target.value)}
              placeholder="Approved MP4, WebM or OGV URL"
            />
            <span className="admin-help">Direct HTTPS media from approved hosts or this project's public storage.</span>
          </label>
          <label className="admin-label">
            <span>Embed URL</span>
            <input
              className="admin-input"
              value={form.embed_url ?? ""}
              onChange={(e) => set("embed_url", e.target.value)}
              placeholder="https://www.youtube-nocookie.com/embed/VIDEO_ID"
            />
            <span className="admin-help">For YouTube, use the same video ID as the source URL.</span>
          </label>
        </div>
        <label className="admin-label">
          <span>Thumbnail URL</span>
          <input
            className="admin-input"
            value={form.thumbnail_url ?? ""}
            onChange={(e) => set("thumbnail_url", e.target.value)}
            placeholder="https://"
          />
        </label>
        <label className="admin-check">
          <input type="checkbox" required checked={form.general_audience_approved === true} onChange={(e) => setForm((previous) => ({ ...previous, general_audience_approved: e.target.checked }))} />
          I have reviewed the video, thumbnail and description for general audiences and confirmed the rights to share them.
        </label>
        <fieldset className="admin-labelset">
          <legend>Categories</legend>
          <div className="flex flex-wrap gap-3">
            {categories.map((cat) => (
              <label key={cat.id} className="admin-check">
                <input
                  type="checkbox"
                  checked={(form.category_ids ?? []).includes(cat.id)}
                  onChange={() => toggleCategory(cat.id)}
                />
                {cat.name}
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <ListControls
        query={query}
        onQueryChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
        page={page}
        pageCount={totalPages}
        total={total}
        onPageChange={setPage}
        placeholder="Search videos…"
      />

      <section className="space-y-2">
        {videos.length === 0 ? (
          <p className="admin-empty">No videos match.</p>
        ) : (
          videos.map((video) => (
            <div key={video.id} className="admin-list-row">
              <div className="min-w-0 flex-1">
                <h2 className="font-medium text-zinc-100">{video.title}</h2>
                <p className="truncate text-sm text-zinc-500">{video.source_url}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() =>
                    setForm({
                      ...video,
                      general_audience_approved: false,
                      category_ids: video.category_ids ?? [],
                    })
                  }
                >
                  <Pencil size={16} />
                  Edit
                </button>
                <button
                  type="button"
                  className="admin-btn-danger"
                  disabled={busyId === video.id}
                  onClick={() => void moveToTrash(video)}
                >
                  <Trash2 size={16} />
                  Trash
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
