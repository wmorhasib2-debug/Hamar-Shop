"use client";
import Link from "next/link";
import { useCart, itemKey } from "@/lib/cart";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { taka } from "@/lib/utils";

export default function Cart() {
  const { items, setQty, subtotal } = useCart();
  if (!items.length) return (
    <div className="space-y-3"><p>আপনার কার্ট খালি।</p><Link href="/" className={buttonVariants()}>কেনাকাটা শুরু করুন</Link></div>
  );
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">কার্ট</h1>
      {items.map((i) => {
        const k = itemKey(i);
        const variant = [i.size, i.color].filter(Boolean).join(" · ");
        return (
          <Card key={k} className="flex items-center justify-between gap-3 p-3">
            <div>
              <p className="font-medium">{i.name}</p>
              {variant && <p className="text-xs text-muted-foreground">{variant}</p>}
              <p className="text-sm text-muted-foreground">{taka(i.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setQty(k, i.qty - 1)} aria-label="কমান">−</Button>
              <span className="w-6 text-center">{i.qty}</span>
              <Button size="sm" variant="outline" onClick={() => setQty(k, i.qty + 1)} aria-label="বাড়ান">+</Button>
            </div>
          </Card>
        );
      })}
      <div className="flex items-center justify-between border-t border-border pt-4">
        <p>সাবটোটাল: <b>{taka(subtotal)}</b> <span className="text-sm text-muted-foreground">(ডেলিভারি চার্জ আলাদা)</span></p>
        <Link href="/checkout" className={buttonVariants({ size: "lg" })}>চেকআউট করুন</Link>
      </div>
    </div>
  );
}
