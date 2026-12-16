import { updateTag } from "next/cache";

export function touchStore(slugs: string[] = []) {
  updateTag("products");
  updateTag("categories");
  updateTag("settings");
  for (const slug of slugs) {
    if (slug) updateTag(`product:${slug}`);
  }
}
