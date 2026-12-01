"use client";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { taka } from "@/lib/utils";

type P = {
  id: string; slug: string; name: string; price: number; stock: number;
  image: string | null; images?: string[]; sizes?: string[]; colors?: string[];
  discount?: number;
};
export function ProductCard({ p }: { p: P }) {
  const { add } = useCart();
  const off = p.discount ?? 0;
  const sale = off > 0 ? Math.round(p.price - (p.price * off) / 100) : p.price;
  const cover = p.image ?? p.images?.[0] ?? null;
  // সাইজ/রঙ থাকলে কার্ড থেকে সরাসরি অর্ডার করা যায় না — বিস্তারিত পেজে নিয়ে যাই
  const hasVariants = !!p.sizes?.length || !!p.colors?.length;
  return (
    <Card className="group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link href={`/product/${p.slug}`} className="relative block">
        <div className="aspect-square overflow-hidden bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {cover && <img src={cover} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />}
        </div>
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded-full bg-destructive px-2 py-0.5 text-xs font-bold text-white shadow">
            -{off}%
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link href={`/product/${p.slug}`} className="line-clamp-2 font-medium leading-snug">{p.name}</Link>
        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-bold text-primary">{taka(sale)}</span>
            {off > 0 && <span className="text-xs text-muted-foreground line-through">{taka(p.price)}</span>}
          </div>
          {p.stock === 0 && <span className="text-xs font-medium text-destructive">স্টক নেই</span>}
        </div>
        {hasVariants ? (
          <Link href={`/product/${p.slug}`} className={buttonVariants({ size: "sm", className: "w-full" })}>বিস্তারিত দেখুন</Link>
        ) : (
          <Button size="sm" disabled={p.stock === 0} onClick={() => add({ ...p, price: sale })}>
            {p.stock === 0 ? "স্টক নেই" : "এখনই অর্ডার করুন"}
          </Button>
        )}
      </div>
    </Card>
  );
}
