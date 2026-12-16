"use client";

import { useState } from "react";

type Uploaded = { url: string; publicId: string | null };

export function ImageUploader({
  images,
  onChange,
  folder,
  multiple = true,
}: {
  images: Uploaded[];
  onChange: (images: Uploaded[]) => void;
  folder: "products" | "categories" | "settings";
  multiple?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("folder", folder);
    for (const file of Array.from(list)) body.append("files", file);
    const response = await fetch("/api/admin/upload", { method: "POST", body });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Upload failed");
      return;
    }
    onChange(multiple ? [...images, ...data.images].slice(0, 8) : data.images.slice(0, 1));
  }

  function move(index: number, direction: -1 | 1) {
    const next = [...images];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  }

  return (
    <div>
      <label className="inline-flex h-10 cursor-pointer items-center border border-foreground px-4 text-[11px] uppercase tracking-[0.16em]">
        {busy ? "Uploading…" : "Upload images"}
        <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} onChange={(event) => upload(event.target.files)} />
      </label>
      {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
      <div className="mt-4 flex flex-wrap gap-3">
        {images.map((image, index) => (
          <div key={image.url} className="w-28">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt="" className="h-36 w-full object-cover" />
            <div className="mt-1 flex flex-wrap gap-2 text-[10px] uppercase tracking-wide">
              {index === 0 ? <span>Primary</span> : <button type="button" onClick={() => move(index, -1)}>Make primary</button>}
              <button type="button" onClick={() => onChange(images.filter((item) => item.url !== image.url))}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
