"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { useCart } from "@/lib/cart";
import { cn, taka } from "@/lib/utils";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: p, isLoading } = trpc.product.bySlug.useQuery(slug);
  // একই ক্যাটাগরির পণ্য — বর্তমান পণ্যটি লোড হলে তবেই আনা হবে
  const related = trpc.product.list.useQuery({ category: p?.category.slug }, { enabled: !!p });
  const { add } = useCart();
  const [active, setActive] = useState(0);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  if (isLoading) return <p className="text-muted-foreground">লোড হচ্ছে…</p>;
  if (!p) return <p>পণ্যটি পাওয়া যায়নি।</p>;

  const off = p.discount ?? 0;
  const sale = off > 0 ? Math.round(p.price - (p.price * off) / 100) : p.price;
  const gallery = [p.image, ...(p.images ?? [])].filter(Boolean) as string[];
  const sizes = p.sizes ?? [];
  const colors = p.colors ?? [];
  const pickSize = size || sizes[0] || "";
  const pickColor = color || colors[0] || "";
  const others = (related.data ?? []).filter((x) => x.id !== p.id).slice(0, 4);

  return (
    <div className="space-y-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {gallery[active] && <img src={gallery[active]} alt={p.name} className="h-full w-full object-cover" />}
            {off > 0 && (
              <span className="absolute left-3 top-3 rounded-full bg-destructive px-2.5 py-1 text-xs font-bold text-white shadow">
                -{off}%
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {gallery.map((src, n) => (
                <button key={src + n} type="button" onClick={() => setActive(n)} aria-label={`ছবি ${n + 1}`}
                  className={cn("h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-muted transition",
                    active === n ? "border-primary" : "border-transparent hover:border-border")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Link href={`/?category=${p.category.slug}`} className="text-sm text-muted-foreground hover:text-primary">
            {p.category.name}
          </Link>
          <h1 className="text-2xl font-bold">{p.name}</h1>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-semibold text-primary">{taka(sale)}</p>
            {off > 0 && <span className="text-sm text-muted-foreground line-through">{taka(p.price)}</span>}
          </div>
          <p className={p.stock > 0 ? "text-sm" : "text-sm font-medium text-destructive"}>
            {p.stock > 0 ? `স্টকে আছে (${p.stock}টি)` : "স্টক নেই"}
          </p>

          {sizes.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-sm font-medium">সাইজ</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button key={s} type="button" onClick={() => setSize(s)}
                    className={cn("min-w-12 rounded-md border px-3 py-1.5 text-sm transition",
                      pickSize === s ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted")}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {colors.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-sm font-medium">রঙ</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button key={c} type="button" onClick={() => setColor(c)}
                    className={cn("rounded-md border px-3 py-1.5 text-sm transition",
                      pickColor === c ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted")}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button size="lg" disabled={p.stock === 0}
            onClick={() => add({ ...p, price: sale, size: sizes.length ? pickSize : null, color: colors.length ? pickColor : null })}>
            {p.stock === 0 ? "স্টক নেই" : "এখনই অর্ডার করুন"}
          </Button>
        </div>
      </div>

      {p.description && (
        <section className="space-y-2">
          <h2 className="text-xl font-bold">বিবরণ</h2>
          <p className="max-w-prose whitespace-pre-line leading-relaxed text-muted-foreground">{p.description}</p>
        </section>
      )}

      {others.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">একই ক্যাটাগরির পণ্য</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {others.map((x) => <ProductCard key={x.id} p={x} />)}
          </div>
        </section>
      )}
    </div>
  );
}
