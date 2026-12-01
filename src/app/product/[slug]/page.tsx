"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { useCart } from "@/lib/cart";
import { taka } from "@/lib/utils";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: p, isLoading } = trpc.product.bySlug.useQuery(slug);
  // একই ক্যাটাগরির পণ্য — বর্তমান পণ্যটি লোড হলে তবেই আনা হবে
  const related = trpc.product.list.useQuery({ category: p?.category.slug }, { enabled: !!p });
  const { add } = useCart();
  if (isLoading) return <p className="text-muted-foreground">লোড হচ্ছে…</p>;
  if (!p) return <p>পণ্যটি পাওয়া যায়নি।</p>;

  const off = p.discount ?? 0;
  const sale = off > 0 ? Math.round(p.price - (p.price * off) / 100) : p.price;
  const others = (related.data ?? []).filter((x) => x.id !== p.id).slice(0, 4);

  return (
    <div className="space-y-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" />}
          {off > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-destructive px-2.5 py-1 text-xs font-bold text-white shadow">
              -{off}%
            </span>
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
          <Button size="lg" disabled={p.stock === 0} onClick={() => add({ ...p, price: sale })}>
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
