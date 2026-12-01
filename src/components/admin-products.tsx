"use client";
import { useRef, useState, type FormEvent } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cn, taka } from "@/lib/utils";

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

// পণ্যের গ্যালারির একাধিক ছবি — একবারে একাধিক ফাইল বেছে নেওয়া যায়
export function ImageListPicker({ value, onChange, max = 6 }: {
  value: string[]; onChange: (urls: string[]) => void; max?: number;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  async function pick(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setError(null);
    try {
      const room = Math.max(0, max - value.length);
      const urls = await Promise.all(Array.from(files).slice(0, room).map(uploadImage));
      onChange([...value, ...urls]);
    } catch (e) { setError(e instanceof Error ? e.message : "আপলোড ব্যর্থ হয়েছে"); }
    finally { setBusy(false); if (inputRef.current) inputRef.current.value = ""; }
  }
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">গ্যালারির ছবি ({value.length}/{max})</p>
      <div className="flex flex-wrap gap-2">
        {value.map((url, n) => (
          <div key={url + n} className="group relative h-20 w-20 overflow-hidden rounded-md bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button type="button" aria-label="ছবি সরান" onClick={() => onChange(value.filter((_, i) => i !== n))}
              className="absolute right-0.5 top-0.5 rounded-full bg-black/60 px-1.5 text-xs text-white opacity-0 transition group-hover:opacity-100">×</button>
          </div>
        ))}
        {value.length < max && (
          <button type="button" disabled={busy} onClick={() => inputRef.current?.click()}
            className="flex h-20 w-20 items-center justify-center rounded-md border border-dashed border-border text-2xl text-muted-foreground hover:bg-muted disabled:opacity-50">
            {busy ? "…" : "+"}
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => pick(e.target.files)} />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

// সাইজ/রঙের মতো ট্যাগ — লিখে Enter বা কমা দিলে যোগ হয়
export function TagInput({ label, values, onChange, placeholder }: {
  label: string; values: string[]; onChange: (v: string[]) => void; placeholder?: string;
}) {
  const [text, setText] = useState("");
  function commit() {
    const parts = text.split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    onChange(Array.from(new Set([...values, ...parts])));
    setText("");
  }
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {values.map((v) => (
            <span key={v} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-sm">
              {v}
              <button type="button" aria-label={`${v} সরান`} onClick={() => onChange(values.filter((x) => x !== v))}
                className="text-muted-foreground hover:text-destructive">×</button>
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Input value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); commit(); } }} />
        <Button type="button" size="sm" variant="outline" onClick={commit}>যোগ</Button>
      </div>
    </div>
  );
}

const selectClass = "h-10 rounded-md border border-border bg-background px-2 text-sm";
const EMPTY_FORM = { name: "", price: "", stock: "", categoryId: "", description: "", discount: "" };

function ProductForm({ categories }: { categories: { id: string; name: string }[] }) {
  const utils = trpc.useContext();
  const [form, setForm] = useState(EMPTY_FORM);
  const [image, setImage] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [featured, setFeatured] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const create = trpc.admin.createProduct.useMutation({
    onSuccess: () => {
      utils.admin.products.invalidate();
      setForm(EMPTY_FORM); setImage(null); setImages([]); setSizes([]); setColors([]);
      setFeatured(false); setIsNew(false); setError(null);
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
      description: form.description || undefined, image, images, sizes, colors,
      discount: Number(form.discount) || 0, featured, isNew,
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
        <div className="space-y-2">
          <p className="text-sm font-medium">প্রধান ছবি</p>
          <ImagePicker value={image} onChange={setImage} />
        </div>
        <ImageListPicker value={images} onChange={setImages} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TagInput label="সাইজ" values={sizes} onChange={setSizes} placeholder="S, M, L, XL" />
          <TagInput label="রঙ" values={colors} onChange={setColors} placeholder="লাল, নীল, কালো" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={create.isLoading}>{create.isLoading ? "সংরক্ষণ হচ্ছে…" : "পণ্য সংরক্ষণ করুন"}</Button>
      </form>
    </Card>
  );
}

type Category = { id: string; name: string };

type AdminProduct = {
  id: string; name: string; price: number; stock: number; image: string | null;
  images: string[]; sizes: string[]; colors: string[]; description: string;
  discount: number; featured: boolean; isNew: boolean;
  categoryId: string;
  category: { name: string };
};

// পণ্যের সব তথ্য একসাথে এডিট করার মডাল
function ProductEditModal({ p, categories, onClose }: { p: AdminProduct; categories: Category[]; onClose: () => void }) {
  const utils = trpc.useContext();
  const [form, setForm] = useState({
    name: p.name, categoryId: p.categoryId, price: String(p.price), stock: String(p.stock),
    discount: String(p.discount), description: p.description,
  });
  const [image, setImage] = useState<string | null>(p.image);
  const [images, setImages] = useState<string[]>(p.images);
  const [sizes, setSizes] = useState<string[]>(p.sizes);
  const [colors, setColors] = useState<string[]>(p.colors);
  const [featured, setFeatured] = useState(p.featured);
  const [isNew, setIsNew] = useState(p.isNew);
  const [error, setError] = useState<string | null>(null);

  const update = trpc.admin.updateProduct.useMutation({
    onSuccess: () => { utils.admin.products.invalidate(); onClose(); },
    onError: (e) => setError(e.message),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) { setError("পণ্যের নাম কমপক্ষে ২ অক্ষরের হতে হবে"); return; }
    setError(null);
    update.mutate({
      id: p.id, name: form.name.trim(), categoryId: form.categoryId,
      price: Math.max(0, Number(form.price) || 0), stock: Math.max(0, Number(form.stock) || 0),
      discount: Math.min(90, Math.max(0, Number(form.discount) || 0)),
      description: form.description, image, images, sizes, colors, featured, isNew,
    });
  }

  return (
    <Modal open onClose={onClose} title="পণ্য সম্পাদনা" subtitle={p.name}
      footer={<>
        <Button type="button" variant="outline" onClick={onClose}>বাতিল</Button>
        <Button type="submit" form="product-edit-form" disabled={update.isLoading}>
          {update.isLoading ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}
        </Button>
      </>}>
      <form id="product-edit-form" onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">পণ্যের নাম</span>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">ক্যাটাগরি</span>
            <select className={cn(selectClass, "w-full")} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} aria-label="ক্যাটাগরি">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">দাম (৳)</span>
            <Input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">স্টক</span>
            <Input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">ছাড় (%)</span>
            <Input type="number" min={0} max={90} value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
          </label>
          <div className="flex items-end gap-4 pb-2 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> টপ সেলে দেখান</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} /> নতুন এসেছে</label>
          </div>
        </div>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium">বিবরণ</span>
          <textarea className="min-h-24 w-full rounded-md border border-border bg-background p-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="পণ্যের বিবরণ" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>

        <div className="space-y-2">
          <p className="text-sm font-medium">প্রধান ছবি</p>
          <ImagePicker value={image} onChange={setImage} />
        </div>
        <ImageListPicker value={images} onChange={setImages} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TagInput label="সাইজ" values={sizes} onChange={setSizes} placeholder="S, M, L, XL" />
          <TagInput label="রঙ" values={colors} onChange={setColors} placeholder="লাল, নীল, কালো" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </form>
    </Modal>
  );
}

function ProductRow({ p, categories }: { p: AdminProduct; categories: Category[] }) {
  const utils = trpc.useContext();
  const [editing, setEditing] = useState(false);
  const remove = trpc.admin.deleteProduct.useMutation({ onSuccess: () => utils.admin.products.invalidate() });
  const tags = [
    p.discount > 0 ? `ছাড় ${p.discount}%` : "",
    p.featured ? "টপ সেল" : "",
    p.isNew ? "নতুন" : "",
    p.images.length ? `${p.images.length}টি গ্যালারি ছবি` : "",
    p.sizes.length ? `সাইজ: ${p.sizes.join("/")}` : "",
    p.colors.length ? `রঙ: ${p.colors.join("/")}` : "",
  ].filter(Boolean);
  return (
    <Card className="flex flex-wrap items-center gap-3 p-3">
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {(p.image ?? p.images[0]) && <img src={p.image ?? p.images[0]} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="min-w-40 flex-1">
        <p className="truncate font-medium">{p.name}</p>
        <p className="text-sm text-muted-foreground">
          {taka(p.price)} · স্টক {p.stock} · {p.category.name}
          {tags.length ? ` · ${tags.join(" · ")}` : ""}
        </p>
      </div>
      <Button size="sm" onClick={() => setEditing(true)}>সম্পাদনা</Button>
      <Button size="sm" variant="destructive" disabled={remove.isLoading}
        onClick={() => { if (confirm(`"${p.name}" মুছবেন?`)) remove.mutate({ id: p.id }); }}>মুছুন</Button>
      {editing && <ProductEditModal p={p} categories={categories} onClose={() => setEditing(false)} />}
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
      {products.data?.map((p) => <ProductRow key={p.id} p={p} categories={categories.data ?? []} />)}
    </div>
  );
}
