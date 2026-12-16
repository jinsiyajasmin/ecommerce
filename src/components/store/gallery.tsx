"use client";

import { useState } from "react";
import { MediaImage } from "@/components/store/media-image";

export function Gallery({ images, name }: { images: { url: string; alt: string | null }[]; name: string }) {
  const [active, setActive] = useState(0);
  const image = images[active];
  return (
    <div>
      <div className="relative aspect-[3/4] bg-[#ebe8e2]">
        <MediaImage src={image?.url} alt={image?.alt || name} priority sizes="(min-width: 1024px) 48vw, 100vw" />
      </div>
      {images.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((item, index) => (
            <button key={item.url} type="button" onClick={() => setActive(index)} className={`relative h-20 w-16 shrink-0 ${index === active ? "ring-1 ring-foreground" : ""}`} aria-label={`Show image ${index + 1}`}>
              <MediaImage src={item.url} alt="" sizes="64px" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
