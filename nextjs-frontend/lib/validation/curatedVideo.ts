import { z } from "zod";

const MEDIA_HOSTS = new Set([
  "upload.wikimedia.org",
  "images-assets.nasa.gov",
  "media.w3.org",
]);

function httpsUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port
      ? url : null;
  } catch {
    return null;
  }
}

function isMediaHost(url: URL): boolean {
  const storage = httpsUrl(process.env.NEXT_PUBLIC_SUPABASE_URL || "");
  return MEDIA_HOSTS.has(url.hostname) ||
    (storage?.origin === url.origin &&
      url.pathname.startsWith("/storage/v1/object/public/"));
}

export function isApprovedStream(value: string): boolean {
  const url = httpsUrl(value);
  return !!url && isMediaHost(url) && /\.(mp4|webm|ogv)$/i.test(url.pathname);
}

export function isApprovedThumbnail(value: string): boolean {
  const url = httpsUrl(value);
  return !!url && (isMediaHost(url) || url.hostname === "i.ytimg.com") &&
    /\.(jpg|jpeg|png|webp|gif)$/i.test(url.pathname);
}

export function isApprovedEmbed(value: string): boolean {
  const url = httpsUrl(value);
  return !!url && url.hostname === "www.youtube-nocookie.com" &&
    /^\/embed\/[A-Za-z0-9_-]{11}$/.test(url.pathname) &&
    !url.search && !url.hash;
}

function isApprovedSource(value: string): boolean {
  const url = httpsUrl(value);
  return !!url && (isMediaHost(url) ||
    ["commons.wikimedia.org", "www.nasa.gov", "science.nasa.gov", "images.nasa.gov"].includes(url.hostname) ||
    (url.hostname === "www.youtube.com" && url.pathname === "/watch" &&
      /^[A-Za-z0-9_-]{11}$/.test(url.searchParams.get("v") || "")));
}

export const videoSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(240),
  description: z.string().trim().max(4000).nullish(),
  source_url: z.string().trim().max(2000).refine(isApprovedSource, "Choose an approved source URL."),
  stream_url: z.string().trim().max(2000).refine((value) => !value || isApprovedStream(value), "Use an approved MP4, WebM or OGV URL.").nullish(),
  embed_url: z.string().trim().max(2000).refine((value) => !value || isApprovedEmbed(value), "Use a YouTube privacy-enhanced embed URL.").nullish(),
  thumbnail_url: z.string().trim().max(2000).refine((value) => !value || isApprovedThumbnail(value), "Use an approved image URL.").nullish(),
  category_ids: z.array(z.string().uuid()).max(20).optional(),
  general_audience_approved: z.literal(true, { errorMap: () => ({ message: "Review the video and confirm its suitability and usage rights." }) }),
}).refine((video) => Boolean(video.stream_url || video.embed_url), {
  message: "Add an approved stream or embed URL.",
});
