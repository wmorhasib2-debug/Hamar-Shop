"use client";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { taka } from "@/lib/utils";

type P = { id: string; slug: string; name: string; price: number; stock: number; image: string | null };
export function ProductCard({ p }: { p: P }) {
  const { add } = useCart();
  return (
    <Card className="flex flex-col overflow-hidden">
      <Link href={`/product/${p.slug}`}>
        <div className="aspect-square bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" loading="lazy" />}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link href={`/product/${p.slug}`} className="font-medium leading-snug">{p.name}</Link>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-primary">{taka(p.price)}</span>
          {p.stock === 0 && <span className="text-xs font-medium text-destructive">স্টক নেই</span>}
        </div>
        <Button size="sm" className="mt-auto" disabled={p.stock === 0} onClick={() => add(p)}>
          {p.stock === 0 ? "স্টক নেই" : "এখনই অর্ডার করুন"}
        </Button>
      </div>
    </Card>
  );
}
