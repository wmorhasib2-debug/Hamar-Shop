"use client";
import { useParams } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { taka } from "@/lib/utils";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: p, isLoading } = trpc.product.bySlug.useQuery(slug);
  const { add } = useCart();
  if (isLoading) return <p className="text-muted-foreground">লোড হচ্ছে…</p>;
  if (!p) return <p>পণ্যটি পাওয়া যায়নি।</p>;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="aspect-square overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" />}
      </div>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{p.category.name}</p>
        <h1 className="text-2xl font-bold">{p.name}</h1>
        <p className="text-2xl font-semibold text-primary">{taka(p.price)}</p>
        <p className="max-w-prose text-muted-foreground">{p.description}</p>
        <p className={p.stock > 0 ? "text-sm" : "text-sm font-medium text-destructive"}>{p.stock > 0 ? `স্টকে আছে (${p.stock}টি)` : "স্টক নেই"}</p>
        <Button size="lg" disabled={p.stock === 0} onClick={() => add(p)}>
          {p.stock === 0 ? "স্টক নেই" : "এখনই অর্ডার করুন"}
        </Button>
      </div>
    </div>
  );
}
