"use client";

import { useMemo, useState } from "react";
import { isApprovedThumbnail } from "@/lib/validation/curatedVideo";

const PLACEHOLDER =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="No thumbnail">
      <rect width="640" height="360" fill="#111827"/>
      <circle cx="320" cy="168" r="42" fill="#1F2937"/>
      <polygon points="308,146 348,168 308,190" fill="#F59E0B"/>
      <text x="320" y="250" text-anchor="middle" fill="#9CA3AF" font-family="system-ui,sans-serif" font-size="22">No thumbnail</text>
    </svg>`
  );

type Props = {
  src?: string | null;
  alt?: string;
  className?: string;
};

export function proxyImageSrc(src?: string | null): string {
  return src && isApprovedThumbnail(src) ? src : PLACEHOLDER;
}

export default function Thumbnail({
  src,
  alt = "",
  className = "aspect-video w-full rounded-xl object-cover bg-cinema-surface",
}: Props) {
  const [failed, setFailed] = useState(false);
  const resolved = useMemo(() => {
    if (!src || failed) return PLACEHOLDER;
    return proxyImageSrc(src);
  }, [src, failed]);

  return (
    <img
      className={className}
      src={resolved}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
