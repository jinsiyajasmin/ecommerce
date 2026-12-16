"use server";

import { touchStore } from "@/lib/cache-tags";
import { prisma } from "@/lib/db";
import { removeStoredImage } from "@/lib/storage";
import { cleanText } from "@/lib/utils";
import { categorySchema } from "@/lib/validators";
import { guardAction } from "@/actions/auth";

export async function saveCategory(input: unknown) {
  await guardAction();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the category details." };
  const data = parsed.data;
  const slugOwner = await prisma.category.findUnique({ where: { slug: data.slug } });
  if (slugOwner && slugOwner.id !== data.id) return { ok: false as const, error: "That URL slug is already used." };
  const payload = {
    name: cleanText(data.name),
    slug: data.slug,
    description: cleanText(data.description || "") || null,
    imageUrl: data.imageUrl || null,
    imagePublicId: data.imagePublicId || null,
    department: data.department,
    displayOrder: data.displayOrder,
    isActive: data.isActive,
  };
  const previous = data.id ? await prisma.category.findUnique({ where: { id: data.id } }) : null;
  if (data.id && !previous) return { ok: false as const, error: "That category no longer exists." };
  const saved = previous
    ? await prisma.category.update({ where: { id: previous.id }, data: payload })
    : await prisma.category.create({ data: payload });
  if (previous?.imagePublicId && previous.imagePublicId !== saved.imagePublicId) {
    await removeStoredImage(previous.imagePublicId).catch(() => undefined);
  }
  touchStore();
  return { ok: true as const, id: saved.id };
}

export async function deleteCategory(id: string) {
  await guardAction();
  const category = await prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
  if (!category) return { ok: false as const, error: "That category no longer exists." };
  if (category._count.products > 0) {
    return { ok: false as const, error: "Move or delete this category's products before deleting it." };
  }
  await prisma.category.delete({ where: { id } });
  await removeStoredImage(category.imagePublicId).catch(() => undefined);
  touchStore();
  return { ok: true as const };
}
