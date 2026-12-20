import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";
import { MAX_UPLOAD_BYTES } from "@/lib/upload-limit";

export class UploadError extends Error {}

export type StoredImage = {
  url: string;
  publicId: string;
};

const FOLDERS = new Set(["products", "categories", "settings"]);

export function assertFolder(folder: string) {
  if (!FOLDERS.has(folder)) throw new UploadError("Unknown upload folder");
  return folder;
}

function sniff(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (buffer.length > 8 && buffer[0] === 0x89 && buffer.toString("ascii", 1, 4) === "PNG") {
    return { ext: "png", mime: "image/png" };
  }
  if (buffer.length > 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return { ext: "webp", mime: "image/webp" };
  }
  if (buffer.length > 12 && buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return { ext: "avif", mime: "image/avif" };
  }
  return null;
}

export function storageBackend(): "cloudinary" | "blob" | "local" | "none" {
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    return "cloudinary";
  }
  if (process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT) return "blob";
  // Vercel cannot keep files written by the app.
  if (process.env.VERCEL) return "none";
  return "local";
}

export async function storeImage(file: File, folderInput: string): Promise<StoredImage> {
  const folder = assertFolder(folderInput);
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new UploadError("Each image must be under 4 MB.");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buffer);
  if (!kind) throw new UploadError("Upload a JPG, PNG, WEBP, or AVIF image.");

  const backend = storageBackend();
  if (backend === "none") throw new UploadError("Photo storage is not set up. Add the three Cloudinary keys to your hosting settings, then redeploy.");
  if (backend === "cloudinary") return uploadCloudinary(buffer, kind.mime, folder);
  if (backend === "blob") return uploadBlob(buffer, kind, folder);
  return uploadLocal(buffer, kind, folder);
}

async function uploadCloudinary(buffer: Buffer, mime: string, folder: string): Promise<StoredImage> {
  const { v2 } = await import("cloudinary");
  v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  const result = await v2.uploader.upload(`data:${mime};base64,${buffer.toString("base64")}`, {
    folder: `aurelle/${folder}`,
    resource_type: "image",
  });
  return { url: result.secure_url, publicId: `cloudinary:${result.public_id}` };
}

async function uploadLocal(buffer: Buffer, kind: { ext: string }, folder: string): Promise<StoredImage> {
  const filename = `${crypto.randomUUID()}.${kind.ext}`;
  const directory = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), buffer);
  return { url: `/uploads/${folder}/${filename}`, publicId: `local:${folder}/${filename}` };
}

async function uploadBlob(buffer: Buffer, kind: { ext: string; mime: string }, folder: string): Promise<StoredImage> {
  const key = `${folder}/${crypto.randomUUID()}.${kind.ext}`;
  const store = getStore("aurelle-images");
  await store.set(key, new Blob([new Uint8Array(buffer)]), { metadata: { contentType: kind.mime } });
  return { url: `/api/media/${key}`, publicId: `blob:${key}` };
}

export async function removeStoredImage(publicId: string | null | undefined) {
  if (!publicId) return;
  if (publicId.startsWith("cloudinary:")) {
    const id = publicId.slice("cloudinary:".length);
    const { v2 } = await import("cloudinary");
    v2.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    await v2.uploader.destroy(id, { resource_type: "image" });
    return;
  }
  if (publicId.startsWith("local:")) {
    const relative = publicId.slice("local:".length);
    const root = path.resolve(process.cwd(), "public", "uploads");
    const target = path.resolve(root, relative);
    if (!target.startsWith(`${root}${path.sep}`)) return;
    await unlink(target).catch(() => undefined);
    return;
  }
  if (publicId.startsWith("blob:")) {
    const key = publicId.slice("blob:".length);
    if (key.includes("..")) return;
    await getStore("aurelle-images").delete(key);
  }
}

export async function readBlob(key: string) {
  if (!/^(products|categories|settings)\/[a-zA-Z0-9-]+\.(jpg|png|webp|avif)$/.test(key)) return null;
  // Netlify Blobs is only reachable on Netlify.
  if (process.env.VERCEL) return null;
  const entry = await getStore("aurelle-images").getWithMetadata(key, { type: "arrayBuffer" });
  if (!entry || !entry.data) return null;
  const contentType = typeof entry.metadata?.contentType === "string" ? entry.metadata.contentType : "image/jpeg";
  return { data: entry.data, contentType };
}
