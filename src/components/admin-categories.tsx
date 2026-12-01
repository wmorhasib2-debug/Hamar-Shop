"use client";
import { useState, type FormEvent } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Cat = { id: string; name: string; slug: string; _count: { products: number } };

function CategoryRow({ c }: { c: Cat }) {
  const utils = trpc.useContext();
  const [name, setName] = useState(c.name);
  const [error, setError] = useState<string | null>(null);
  const invalidate = () => { utils.admin.categories.invalidate(); utils.product.categories.invalidate(); };
  const update = trpc.admin.updateCategory.useMutation({ onSuccess: invalidate, onError: (e) => setError(e.message) });
  const remove = trpc.admin.deleteCategory.useMutation({ onSuccess: invalidate, onError: (e) => setError(e.message) });
  const changed = name.trim() !== c.name && name.trim().length >= 2;
  return (
    <Card className="space-y-2 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <Input className="max-w-xs flex-1" value={name} onChange={(e) => { setName(e.target.value); setError(null); }} aria-label={`${c.name} নাম`} />
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{c._count.products}টি পণ্য</span>
        <Button size="sm" disabled={!changed || update.isLoading} onClick={() => update.mutate({ id: c.id, name: name.trim() })}>নাম বদলান</Button>
        <Button size="sm" variant="destructive" disabled={remove.isLoading}
          onClick={() => { if (confirm(`"${c.name}" ক্যাটাগরি মুছবেন?`)) remove.mutate({ id: c.id }); }}>মুছুন</Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </Card>
  );
}

export function AdminCategories() {
  const utils = trpc.useContext();
  const cats = trpc.admin.categories.useQuery(undefined, { retry: false });
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const create = trpc.admin.createCategory.useMutation({
    onSuccess: () => { utils.admin.categories.invalidate(); utils.product.categories.invalidate(); setName(""); setError(null); },
    onError: (e) => setError(e.message),
  });
  function submit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) { setError("অন্তত ২ অক্ষরের নাম দিন"); return; }
    create.mutate({ name: name.trim() });
  }
  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-bold">ক্যাটাগরি</h2>
      <Card className="space-y-2 p-4">
        <form onSubmit={submit} className="flex flex-wrap items-center gap-3">
          <Input className="max-w-xs flex-1" placeholder="নতুন ক্যাটাগরির নাম…" value={name} onChange={(e) => { setName(e.target.value); setError(null); }} />
          <Button type="submit" disabled={create.isLoading}>{create.isLoading ? "যোগ হচ্ছে…" : "ক্যাটাগরি যোগ করুন"}</Button>
        </form>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </Card>
      {cats.isLoading ? <p className="text-muted-foreground">লোড হচ্ছে…</p>
        : !cats.data?.length ? <p className="text-muted-foreground">কোনো ক্যাটাগরি নেই। উপরে একটি যোগ করুন।</p>
        : cats.data.map((c) => <CategoryRow key={c.id} c={c} />)}
    </div>
  );
}
