"use client";

import { useState } from "react";
import { MAX_UPLOAD_BYTES } from "@/lib/upload-limit";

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

  // One request per photo keeps each request within the host's size limit.
  async function send(file: File): Promise<Uploaded[]> {
    if (file.size > MAX_UPLOAD_BYTES) throw new Error(`${file.name} is over 4 MB. Choose a smaller photo.`);
    const body = new FormData();
    body.set("folder", folder);
    body.append("files", file);
    const response = await fetch("/api/admin/upload", { method: "POST", body });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.images) throw new Error(data?.error || `Could not upload ${file.name}.`);
    return data.images;
  }

  async function upload(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    setError("");
    const uploaded: Uploaded[] = [];
    const room = multiple ? 8 - images.length : 1;
    if (room < 1) setError("A product can have up to 8 photos.");
    try {
      for (const file of Array.from(list).slice(0, Math.max(room, 0))) uploaded.push(...(await send(file)));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed");
    }
    setBusy(false);
    if (uploaded.length) onChange(multiple ? [...images, ...uploaded] : uploaded.slice(0, 1));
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
      <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-foreground px-4 text-sm font-semibold">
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
