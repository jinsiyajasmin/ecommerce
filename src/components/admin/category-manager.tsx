"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteCategory, saveCategory } from "@/actions/categories";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { slugify } from "@/lib/commerce";
import { categorySchema } from "@/lib/validators";

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  imagePublicId: string | null;
  department: "MEN" | "WOMEN" | "UNISEX";
  displayOrder: number;
  isActive: boolean;
  productCount: number;
};

type CategoryForm = {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  imagePublicId: string | null;
  department: "MEN" | "WOMEN" | "UNISEX";
  displayOrder: number;
  isActive: boolean;
};

const empty: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  imagePublicId: null,
  department: "UNISEX",
  displayOrder: 0,
  isActive: true,
};

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CategoryForm>(empty);
  const [id, setId] = useState<string | undefined>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function edit(category?: CategoryRow) {
    setId(category?.id);
    setForm(category ? {
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imageUrl,
      imagePublicId: category.imagePublicId,
      department: category.department,
      displayOrder: category.displayOrder,
      isActive: category.isActive,
    } : empty);
    setError("");
    setOpen(true);
  }

  async function onSave(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    const parsed = categorySchema.safeParse({ ...form, id, displayOrder: Number(form.displayOrder) });
    if (!parsed.success) {
      setPending(false);
      setError(parsed.error.issues[0]?.message ?? "Check the category.");
      return;
    }
    const result = await saveCategory(parsed.data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success("Category saved");
    setOpen(false);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-4xl">Categories</h1>
        <Button type="button" onClick={() => edit()}>New category</Button>
      </div>
      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full text-sm">
          <thead className="text-left text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <tr><th className="p-3">Name</th><th className="p-3">Department</th><th className="p-3">Order</th><th className="p-3">Products</th><th className="p-3">Status</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-t border-border">
                <td className="p-3">{category.name}</td>
                <td className="p-3">{category.department}</td>
                <td className="p-3">{category.displayOrder}</td>
                <td className="p-3">{category.productCount}</td>
                <td className="p-3">{category.isActive ? "Active" : "Hidden"}</td>
                <td className="p-3 text-right">
                  <button type="button" className="underline" onClick={() => edit(category)}>Edit</button>
                  <button type="button" className="ml-4 underline" onClick={async () => {
                    if (!confirm(`Delete ${category.name}?`)) return;
                    const result = await deleteCategory(category.id);
                    if (!result.ok) toast.error(result.error);
                    else { toast.success("Category deleted"); router.refresh(); }
                  }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={open} onOpenChange={setOpen} title={id ? "Edit category" : "New category"}>
        <form onSubmit={onSave} className="space-y-4">
          <Field label="Name"><Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value, slug: id ? current.slug : slugify(event.target.value) }))} /></Field>
          <Field label="Slug"><Input value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: slugify(event.target.value) }))} /></Field>
          <Field label="Description"><Textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} /></Field>
          <Field label="Department">
            <select className="h-11 w-full border border-border bg-white px-3" value={form.department} onChange={(event) => setForm((current) => ({ ...current, department: event.target.value as CategoryRow["department"] }))}>
              <option value="MEN">Men</option>
              <option value="WOMEN">Women</option>
              <option value="UNISEX">Unisex</option>
            </select>
          </Field>
          <Field label="Display order"><Input type="number" value={form.displayOrder} onChange={(event) => setForm((current) => ({ ...current, displayOrder: Number(event.target.value) }))} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))} /> Active</label>
          <ImageUploader
            multiple={false}
            folder="categories"
            images={form.imageUrl ? [{ url: form.imageUrl, publicId: form.imagePublicId }] : []}
            onChange={(images) => setForm((current) => ({ ...current, imageUrl: images[0]?.url ?? "", imagePublicId: images[0]?.publicId ?? null }))}
          />
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save category"}</Button>
        </form>
      </Modal>
    </div>
  );
}
