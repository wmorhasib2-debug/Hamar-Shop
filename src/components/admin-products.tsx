"use client";
import { useRef, useState, type FormEvent } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { taka } from "@/lib/utils";

export async function uploadImage(file: File) {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "ছবি আপলোড ব্যর্থ হয়েছে");
  return data.url as string;
}

export function ImagePicker({ value, onChange, showPreview = true }: {
  value: string | null; onChange: (url: string | null) => void; showPreview?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  async function pick(file?: File) {
    if (!file) return;
    setBusy(true); setError(null);
    try { onChange(await uploadImage(file)); }
    catch (e) { setError(e instanceof Error ? e.message : "আপলোড ব্যর্থ হয়েছে"); }
    finally { setBusy(false); if (inputRef.current) inputRef.current.value = ""; }
  }
  return (
    <div className="flex items-center gap-3">
      {showPreview && (
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value && <img src={value} alt="" className="h-full w-full object-cover" />}
        </div>
      )}
      <div className="space-y-1">
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? "আপলোড হচ্ছে…" : value ? "ছবি বদলান" : "ছবি আপলোড"}
          </Button>
          {value && <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}>মুছুন</Button>}
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </div>
  );
}

const selectClass = "h-10 rounded-md border border-border bg-background px-2 text-sm";

function ProductForm({ categories }: { categories: { id: string; name: string }[] }) {
  const utils = trpc.useContext();
  const [form, setForm] = useState({ name: "", price: "", stock: "", categoryId: "", description: "", discount: "" });
  const [image, setImage] = useState<string | null>(null);
  const [featured, setFeatured] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const create = trpc.admin.createProduct.useMutation({
    onSuccess: () => {
      utils.admin.products.invalidate();
      setForm({ name: "", price: "", stock: "", categoryId: "", description: "", discount: "" });
      setImage(null); setFeatured(false); setIsNew(false); setError(null);
    },
    onError: (e) => setError(e.message),
  });
  function submit(e: FormEvent) {
    e.preventDefault();
    const categoryId = form.categoryId || categories[0]?.id;
    if (!categoryId) { setError("প্রথমে একটি ক্যাটাগরি তৈরি করুন"); return; }
    setError(null);
    create.mutate({
      name: form.name, categoryId, price: Number(form.price) || 0, stock: Number(form.stock) || 0,
      description: form.description || undefined, image, discount: Number(form.discount) || 0, featured, isNew,
    });
  }
  return (
    <Card className="space-y-3 p-4">
      <h3 className="font-semibold">নতুন পণ্য যোগ করুন</h3>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input placeholder="পণ্যের নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} />
          <select className={selectClass} value={form.categoryId || categories[0]?.id || ""} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} aria-label="ক্যাটাগরি">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Input type="number" min={0} placeholder="দাম (৳)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          <Input type="number" min={0} placeholder="স্টক" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
          <Input type="number" min={0} max={90} placeholder="ছাড় (%)" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> টপ সেলে দেখান</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} /> নতুন এসেছে</label>
        </div>
        <textarea className="min-h-20 w-full rounded-md border border-border bg-background p-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="বিবরণ (ঐচ্ছিক)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <ImagePicker value={image} onChange={setImage} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={create.isLoading}>{create.isLoading ? "সংরক্ষণ হচ্ছে…" : "পণ্য সংরক্ষণ করুন"}</Button>
      </form>
    </Card>
  );
}

type AdminProduct = {
  id: string; name: string; price: number; stock: number; image: string | null;
  discount: number; featured: boolean; isNew: boolean;
  category: { name: string };
};

function ProductRow({ p }: { p: AdminProduct }) {
  const utils = trpc.useContext();
  const setStock = trpc.admin.setStock.useMutation({ onSuccess: () => utils.admin.products.invalidate() });
  const update = trpc.admin.updateProduct.useMutation({ onSuccess: () => utils.admin.products.invalidate() });
  const remove = trpc.admin.deleteProduct.useMutation({ onSuccess: () => utils.admin.products.invalidate() });
  return (
    <Card className="flex flex-wrap items-center gap-3 p-3">
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-40 flex-1">
        <p className="truncate font-medium">{p.name}</p>
        <p className="text-sm text-muted-foreground">{taka(p.price)} · {p.category.name}{p.discount > 0 ? ` · ছাড় ${p.discount}%` : ""}</p>
      </div>
      <ImagePicker value={p.image} onChange={(url) => update.mutate({ id: p.id, image: url })} showPreview={false} />
      <Input type="number" min={0} max={90} className="w-20" defaultValue={p.discount} aria-label={`${p.name} ছাড় %`}
        onBlur={(e) => { const v = Number(e.target.value); if (v !== p.discount) update.mutate({ id: p.id, discount: v }); }} />
      <Button size="sm" variant={p.featured ? "default" : "outline"} onClick={() => update.mutate({ id: p.id, featured: !p.featured })}>টপ সেল</Button>
      <Button size="sm" variant={p.isNew ? "default" : "outline"} onClick={() => update.mutate({ id: p.id, isNew: !p.isNew })}>নতুন</Button>
      <Input type="number" min={0} className="w-24" defaultValue={p.stock} aria-label={`${p.name} স্টক`}
        onBlur={(e) => { const v = Number(e.target.value); if (v !== p.stock) setStock.mutate({ id: p.id, stock: v }); }} />
      <Button size="sm" variant="destructive" disabled={remove.isLoading}
        onClick={() => { if (confirm(`"${p.name}" মুছবেন?`)) remove.mutate({ id: p.id }); }}>মুছুন</Button>
    </Card>
  );
}

export function AdminProducts() {
  const categories = trpc.product.categories.useQuery();
  const products = trpc.admin.products.useQuery(undefined, { retry: false });
  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-bold">পণ্য</h2>
      <ProductForm categories={categories.data ?? []} />
      {products.data?.map((p) => <ProductRow key={p.id} p={p} />)}
    </div>
  );
}
