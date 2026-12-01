"use client";
import Link from "next/link";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { useCart, itemKey } from "@/lib/cart";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn, taka } from "@/lib/utils";

export function CartDrawer() {
  const { items, setQty, subtotal, count, open, setOpen } = useCart();
  const close = () => setOpen(false);
  return (
    <>
      <div aria-hidden onClick={close}
        className={cn("fixed inset-0 z-40 bg-black/40 transition-opacity duration-300", open ? "opacity-100" : "pointer-events-none opacity-0")} />
      <aside role="dialog" aria-label="কার্ট" aria-hidden={!open}
        className={cn("fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col border-l border-border bg-background shadow-xl transition-transform duration-300", open ? "translate-x-0" : "translate-x-full")}>
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="flex items-center gap-2 font-semibold"><ShoppingBag className="h-5 w-5" /> আপনার কার্ট ({count})</h2>
          <Button variant="ghost" size="sm" onClick={close} aria-label="বন্ধ করুন"><X className="h-4 w-4" /></Button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {!items.length ? (
            <p className="text-muted-foreground">কার্ট খালি। পছন্দের পণ্য যোগ করুন।</p>
          ) : items.map((i) => {
            const k = itemKey(i);
            const variant = [i.size, i.color].filter(Boolean).join(" · ");
            return (
            <div key={k} className="flex items-center gap-2 rounded-md border border-border p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{i.name}</p>
                {variant && <p className="text-xs text-muted-foreground">{variant}</p>}
                <p className="text-sm text-muted-foreground">{taka(i.price)}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => setQty(k, i.qty - 1)} aria-label="কমান">−</Button>
              <span className="w-6 text-center text-sm">{i.qty}</span>
              <Button size="sm" variant="outline" onClick={() => setQty(k, i.qty + 1)} aria-label="বাড়ান">+</Button>
              <Button size="sm" variant="ghost" onClick={() => setQty(k, 0)} aria-label="সরান"><Trash2 className="h-4 w-4" /></Button>
            </div>
            );
          })}
        </div>

        {!!items.length && (
          <div className="space-y-3 border-t border-border p-4">
            <div className="flex justify-between text-sm"><span>সাবটোটাল</span><b>{taka(subtotal)}</b></div>
            <p className="text-xs text-muted-foreground">ডেলিভারি চার্জ চেকআউটে যোগ হবে — ঢাকায় ৳৬০, বাইরে ৳১২০।</p>
            <Link href="/checkout" onClick={close} className={buttonVariants({ size: "lg", className: "w-full" })}>অর্ডার নিশ্চিত করুন</Link>
            <Button variant="ghost" className="w-full" onClick={close}>আরও কেনাকাটা করুন</Button>
          </div>
        )}
      </aside>
    </>
  );
}
