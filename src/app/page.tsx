"use client";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";

export default function Home() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>();
  const cats = trpc.product.categories.useQuery();
  const products = trpc.product.list.useQuery({ q: q || undefined, category });
  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">কারিগরের হাত থেকে সরাসরি আপনার ঘরে</h1>
        <p className="text-muted-foreground">পণ্য হাতে পেয়ে টাকা দিন। ক্যাশ অন ডেলিভারি সারা বাংলাদেশে।</p>
      </section>
      <Input placeholder="পণ্য খুঁজুন…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="পণ্য খুঁজুন" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={category ? "outline" : "default"} onClick={() => setCategory(undefined)}>সব</Button>
        {cats.data?.map((c) => (
          <Button key={c.id} size="sm" variant={category === c.slug ? "default" : "outline"} onClick={() => setCategory(c.slug)}>{c.name}</Button>
        ))}
      </div>
      {products.isLoading ? <p className="text-muted-foreground">লোড হচ্ছে…</p>
        : !products.data?.length ? <p className="text-muted-foreground">কোনো পণ্য পাওয়া যায়নি। অন্য শব্দে খুঁজুন।</p>
        : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{products.data.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  );
}
