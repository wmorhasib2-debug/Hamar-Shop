"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/lib/cart";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { taka } from "@/lib/utils";

export default function Checkout() {
  const { data: session, status } = useSession();
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [f, setF] = useState({ name: "", phone: "", address: "", area: "dhaka" as "dhaka" | "outside" });
  const shipping = f.area === "dhaka" ? 60 : 120;
  const create = trpc.order.create.useMutation({
    onSuccess: () => { clear(); router.push("/orders?success=1"); },
  });

  if (status === "loading") return null;
  if (!session) return (
    <div className="space-y-3"><p>অর্ডার দিতে আগে লগইন করুন।</p><Link href="/login" className={buttonVariants()}>লগইন</Link></div>
  );
  if (!items.length) return <p>কার্ট খালি।</p>;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); create.mutate({ ...f, items: items.map((i) => ({ productId: i.id, qty: i.qty })) }); }}>
        <h1 className="text-2xl font-bold">ডেলিভারির তথ্য</h1>
        <div className="space-y-1"><Label htmlFor="name">নাম</Label><Input id="name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div className="space-y-1"><Label htmlFor="phone">মোবাইল নম্বর</Label><Input id="phone" required inputMode="numeric" placeholder="01XXXXXXXXX" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
        <div className="space-y-1"><Label htmlFor="address">সম্পূর্ণ ঠিকানা</Label><Input id="address" required value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></div>
        <div className="flex gap-2">
          {(["dhaka", "outside"] as const).map((a) => (
            <Button key={a} type="button" variant={f.area === a ? "default" : "outline"} onClick={() => setF({ ...f, area: a })}>{a === "dhaka" ? "ঢাকার ভেতরে" : "ঢাকার বাইরে"}</Button>
          ))}
        </div>
        {create.error && <p className="text-sm text-destructive">{create.error.message}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={create.isLoading}>{create.isLoading ? "অর্ডার হচ্ছে…" : "অর্ডার নিশ্চিত করুন"}</Button>
      </form>
      <Card className="h-fit space-y-2 p-4">
        <h2 className="font-semibold">অর্ডার সারাংশ</h2>
        {items.map((i) => <div key={i.id} className="flex justify-between text-sm"><span>{i.name} × {i.qty}</span><span>{taka(i.price * i.qty)}</span></div>)}
        <div className="flex justify-between text-sm"><span>ডেলিভারি চার্জ</span><span>{taka(shipping)}</span></div>
        <div className="flex justify-between border-t border-border pt-2 font-semibold"><span>মোট</span><span>{taka(subtotal + shipping)}</span></div>
        <p className="text-sm text-muted-foreground">পেমেন্ট: ক্যাশ অন ডেলিভারি</p>
      </Card>
    </div>
  );
}
