"use client";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useCart, itemKey } from "@/lib/cart";
import { track } from "@/lib/pixel";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { PhoneInput } from "@/components/phone-input";
import { taka } from "@/lib/utils";
import { ZILLAS, shippingFor } from "@/lib/bd";
import { isValidPhone } from "@/lib/phone";

const STORAGE_KEY = "checkout";

type Form = { name: string; phone: string; address: string; thana: string; zilla: string; note: string };
const EMPTY: Form = { name: "", phone: "", address: "", thana: "", zilla: "", note: "" };

export default function Checkout() {
  const { data: session } = useSession();
  const { items, subtotal, clear } = useCart();
  const [f, setF] = useState<Form>(EMPTY);
  const [placed, setPlaced] = useState<{ number: number; total: number } | null>(null);

  const me = trpc.order.myContact.useQuery(undefined, { enabled: !!session, retry: false });
  const create = trpc.order.create.useMutation({
    onSuccess: (o) => {
      // অর্ডার সফল হলে Pixel-এ Purchase ইভেন্ট
      track("Purchase", {
        value: o.total, currency: "BDT",
        content_ids: items.map((i) => i.id),
        contents: items.map((i) => ({ id: i.id, quantity: i.qty, item_price: i.price })),
        num_items: items.reduce((s, i) => s + i.qty, 0),
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(f));
      clear();
      setPlaced({ number: o.number, total: o.total });
    },
  });

  // অতিথির জন্য আগের দেওয়া ঠিকানা মনে রাখি
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved) setF((p) => ({ ...p, ...saved }));
    } catch {}
  }, []);

  // লগইন থাকলে অ্যাকাউন্টে সেভ করা ঠিকানা দিয়ে ফর্ম ভরে দিই
  useEffect(() => {
    const c = me.data;
    if (!c) return;
    setF((p) => ({
      ...p,
      name: p.name || c.name, phone: p.phone || c.phone, address: p.address || c.address,
      thana: p.thana || c.thana, zilla: p.zilla || c.zilla,
    }));
  }, [me.data]);

  // চেকআউট পেজে এলেই Pixel-এ InitiateCheckout (একবারই)
  const firedInitiate = useRef(false);
  useEffect(() => {
    if (placed || firedInitiate.current || !items.length) return;
    firedInitiate.current = true;
    track("InitiateCheckout", {
      value: subtotal, currency: "BDT",
      content_ids: items.map((i) => i.id),
      contents: items.map((i) => ({ id: i.id, quantity: i.qty, item_price: i.price })),
      num_items: items.reduce((s, i) => s + i.qty, 0),
    });
  }, [items, placed, subtotal]);

  if (placed) return (
    <div className="mx-auto max-w-lg space-y-4 py-8 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
      <h1 className="text-2xl font-bold">অর্ডার সফল হয়েছে!</h1>
      <Card className="space-y-1 p-4 text-left">
        <p>অর্ডার নম্বর: <b>#{placed.number}</b></p>
        <p>মোট: <b>{taka(placed.total)}</b> (ক্যাশ অন ডেলিভারি)</p>
        <p className="text-sm text-muted-foreground">আমাদের প্রতিনিধি শীঘ্রই আপনার নম্বরে ফোন করে অর্ডার কনফার্ম করবেন।</p>
      </Card>
      <div className="flex justify-center gap-2">
        {session && <Link href="/orders" className={buttonVariants()}>আমার অর্ডার</Link>}
        <Link href="/" className={buttonVariants({ variant: "outline" })}>আরও কিনুন</Link>
      </div>
    </div>
  );

  if (!items.length) return (
    <div className="space-y-3">
      <p className="text-muted-foreground">কার্ট খালি।</p>
      <Link href="/" className={buttonVariants()}>কেনাকাটা শুরু করুন</Link>
    </div>
  );

  const shipping = f.zilla ? shippingFor(f.zilla) : 0;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        if (!isValidPhone(f.phone)) return; // ভুল নম্বর নিয়ে সাবমিট হবে না
        create.mutate({ ...f, items: items.map((i) => ({ productId: i.id, qty: i.qty, size: i.size ?? undefined, color: i.color ?? undefined })) });
      }}>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">ডেলিভারির তথ্য</h1>
          {!session && <p className="text-sm text-muted-foreground">লগইন ছাড়াই অর্ডার করতে পারবেন। চাইলে পরে লগইন করে অর্ডারের হিসাব রাখতে পারবেন।</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1"><Label htmlFor="name">নাম</Label><Input id="name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div className="space-y-1">
            <Label htmlFor="phone">মোবাইল নম্বর</Label>
            <PhoneInput id="phone" value={f.phone} onChange={(v) => setF({ ...f, phone: v })} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="zilla">জেলা</Label>
            <select id="zilla" required value={f.zilla} onChange={(e) => setF({ ...f, zilla: e.target.value })}
              className="flex h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="" disabled>জেলা নির্বাচন করুন</option>
              {ZILLAS.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>
          <div className="space-y-1"><Label htmlFor="thana">থানা / উপজেলা</Label><Input id="thana" required placeholder="যেমন: সাভার" value={f.thana} onChange={(e) => setF({ ...f, thana: e.target.value })} /></div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="address">সম্পূর্ণ ঠিকানা</Label>
          <textarea id="address" required rows={3} placeholder="বাসা/রোড/এলাকা" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })}
            className="w-full rounded-md border border-border bg-background p-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </div>

        <div className="space-y-1">
          <Label htmlFor="note">নোট (ঐচ্ছিক)</Label>
          <Input id="note" placeholder="ডেলিভারি সম্পর্কে কিছু বলার থাকলে লিখুন" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
        </div>

        {create.error && <p className="text-sm text-destructive">{create.error.message}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={create.isLoading}>{create.isLoading ? "অর্ডার হচ্ছে…" : "অর্ডার নিশ্চিত করুন"}</Button>
      </form>

      <Card className="h-fit space-y-2 p-4">
        <h2 className="font-semibold">অর্ডার সারাংশ</h2>
        {items.map((i) => {
          const variant = [i.size, i.color].filter(Boolean).join(" · ");
          return (
            <div key={itemKey(i)} className="flex justify-between text-sm">
              <span>{i.name}{variant ? ` (${variant})` : ""} × {i.qty}</span>
              <span>{taka(i.price * i.qty)}</span>
            </div>
          );
        })}
        <div className="flex justify-between text-sm"><span>ডেলিভারি চার্জ{f.zilla ? ` (${f.zilla})` : ""}</span><span>{f.zilla ? taka(shipping) : "জেলা নির্বাচন করুন"}</span></div>
        <div className="flex justify-between border-t border-border pt-2 font-semibold"><span>মোট</span><span>{taka(subtotal + shipping)}</span></div>
        <p className="text-sm text-muted-foreground">ঢাকার ভেতরে ৬০৳ · ঢাকার বাইরে ১২০৳</p>
        <p className="text-sm text-muted-foreground">পেমেন্ট: ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে টাকা দিন)</p>
      </Card>
    </div>
  );
}
