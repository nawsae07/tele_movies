"use client";

import { isApprovedEmbed, isApprovedStream } from "@/lib/validation/curatedVideo";

type Props = {
  streamUrl?: string | null;
  embedUrl?: string | null;
  title: string;
};

export function VideoPlayer({ streamUrl, embedUrl, title }: Props) {
  if (streamUrl && isApprovedStream(streamUrl)) {
    return <video className="aspect-video w-full rounded-xl bg-black" src={streamUrl}
      controls playsInline preload="metadata" aria-label={title} />;
  }
  if (embedUrl && isApprovedEmbed(embedUrl)) {
    return <iframe className="aspect-video w-full rounded-xl bg-black"
      src={embedUrl} title={title} allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen referrerPolicy="strict-origin-when-cross-origin" loading="lazy" />;
  }
  return <p className="rounded-xl bg-zinc-900 p-6 text-center">Video unavailable.</p>;
}
