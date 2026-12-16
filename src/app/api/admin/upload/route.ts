import { getCurrentAdmin } from "@/lib/auth";
import { assertRateLimit, clientKey } from "@/lib/rate-limit";
import { storeImage } from "@/lib/storage";

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!sameOrigin(request)) return Response.json({ error: "Invalid origin" }, { status: 403 });

  const ip = await clientKey();
  const allowed = await assertRateLimit(`upload:${admin.id}:${ip}`, 40, 10 * 60 * 1000);
  if (!allowed) return Response.json({ error: "Too many uploads. Wait a few minutes." }, { status: 429 });

  const form = await request.formData();
  const folder = String(form.get("folder") || "products");
  const files = form.getAll("files").filter((entry): entry is File => entry instanceof File);
  if (!files.length) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  if (files.length > 8) return Response.json({ error: "Upload up to 8 images at a time." }, { status: 400 });

  try {
    const images = [];
    for (const file of files) images.push(await storeImage(file, folder));
    return Response.json({ images });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not upload the image.";
    const safe = message.includes("5 MB") || message.includes("JPG") || message.includes("folder") ? message : "Could not upload the image.";
    return Response.json({ error: safe }, { status: 400 });
  }
}
