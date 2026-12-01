"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { LogOut, Package, ShoppingBag, ShieldCheck, Phone, MapPin, User, Pencil } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PhoneInput } from "@/components/phone-input";
import { ZILLAS } from "@/lib/bd";
import { isValidPhone } from "@/lib/phone";

type Contact = { name: string; phone: string; address: string; thana: string; zilla: string };
const EMPTY: Contact = { name: "", phone: "", address: "", thana: "", zilla: "" };
const selectClass = "flex h-10 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function Account() {
  const { data: session, status } = useSession();
  // লগইন থাকলে আগের অর্ডার থেকে সেভ করা ঠিকানা/ফোন দেখাই
  const me = trpc.order.myContact.useQuery(undefined, { enabled: status === "authenticated", retry: false });
  const utils = trpc.useContext();
  const [editing, setEditing] = useState(false);
  const [f, setF] = useState<Contact>(EMPTY);

  // সেভ করা তথ্য এলে ফর্মে ভরে দিই
  useEffect(() => { if (me.data) setF(me.data); }, [me.data]);

  const save = trpc.order.updateContact.useMutation({
    onSuccess: (d) => { setF(d); utils.order.myContact.setData(undefined, d); setEditing(false); },
  });

  if (status === "loading") {
    return (
      <Card className="mx-auto max-w-lg space-y-3 p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-14 w-14 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
      </Card>
    );
  }

  if (!session) {
    return (
      <Card className="mx-auto max-w-sm space-y-4 p-6 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-muted">
          <User className="h-7 w-7 text-muted-foreground" />
        </div>
        <h1 className="text-xl font-bold">প্রোফাইল</h1>
        <p className="text-sm text-muted-foreground">অর্ডার দেখতে ও ডেলিভারি ঠিকানা সেভ রাখতে লগইন করুন।</p>
        <Link href="/login" className={buttonVariants({ className: "w-full" })}>লগইন করুন</Link>
      </Card>
    );
  }

  const u = session.user;
  const c = me.data ?? EMPTY;
  const hasInfo = !!(c.phone || c.address);
  const place = [c.address, c.thana, c.zilla].filter(Boolean).join(", ");

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Card className="space-y-3 p-6">
        <div className="flex items-center gap-3">
          {u.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={u.image} alt="" className="h-14 w-14 rounded-full object-cover" />
          ) : (
            <div className="grid h-14 w-14 place-items-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
              {(u.name ?? "ব").trim().charAt(0)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold">{u.name ?? "ব্যবহারকারী"}</p>
            <p className="truncate text-sm text-muted-foreground">{u.email}</p>
          </div>
          {u.isAdmin && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">অ্যাডমিন</span>}
        </div>
      </Card>

      {/* ---------- ডেলিভারি ঠিকানা — এখান থেকেই বদলানো যায় ---------- */}
      <Card className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted-foreground">ডেলিভারি ঠিকানা</h2>
          {!editing && (
            <Button size="sm" variant="outline" onClick={() => { setF(c); setEditing(true); }}>
              <Pencil className="h-3.5 w-3.5" /> {hasInfo ? "পরিবর্তন করুন" : "যোগ করুন"}
            </Button>
          )}
        </div>

        {editing ? (
          <form className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            if (!isValidPhone(f.phone)) return;
            save.mutate({ ...f, zilla: f.zilla || ZILLAS[0] });
          }}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label htmlFor="c-name">নাম</Label><Input id="c-name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
              <div className="space-y-1"><Label htmlFor="c-phone">মোবাইল নম্বর</Label><PhoneInput id="c-phone" value={f.phone} onChange={(v) => setF({ ...f, phone: v })} /></div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="c-zilla">জেলা</Label>
                <select id="c-zilla" required value={f.zilla} onChange={(e) => setF({ ...f, zilla: e.target.value })} className={selectClass}>
                  <option value="" disabled>জেলা নির্বাচন করুন</option>
                  {ZILLAS.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </div>
              <div className="space-y-1"><Label htmlFor="c-thana">থানা / উপজেলা</Label><Input id="c-thana" required placeholder="যেমন: সাভার" value={f.thana} onChange={(e) => setF({ ...f, thana: e.target.value })} /></div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="c-address">সম্পূর্ণ ঠিকানা</Label>
              <textarea id="c-address" required rows={3} placeholder="বাসা/রোড/এলাকা" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })}
                className="w-full rounded-md border border-border bg-background p-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>

            {save.error && <p className="text-sm text-destructive">{save.error.message}</p>}
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={save.isLoading}>{save.isLoading ? "সেভ হচ্ছে…" : "সেভ করুন"}</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => { setF(c); setEditing(false); }}>বাতিল</Button>
            </div>
          </form>
        ) : hasInfo ? (
          <div className="space-y-2">
            {c.phone && <p className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-muted-foreground" />{c.phone}</p>}
            {place && <p className="flex items-start gap-2 text-sm"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />{place}</p>}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">এখনো কোনো ঠিকানা সেভ করা হয়নি। অর্ডারের সময় এই ঠিকানা নিজে থেকেই বসে যাবে।</p>
        )}
      </Card>

      <div className="grid gap-2">
        <Link href="/orders" className={buttonVariants({ variant: "outline", className: "justify-start" })}>
          <Package className="h-4 w-4" /> আমার অর্ডার
        </Link>
        <Link href="/cart" className={buttonVariants({ variant: "outline", className: "justify-start" })}>
          <ShoppingBag className="h-4 w-4" /> কার্ট
        </Link>
        {u.isAdmin && (
          <Link href="/admin" className={buttonVariants({ variant: "outline", className: "justify-start" })}>
            <ShieldCheck className="h-4 w-4" /> অ্যাডমিন ড্যাশবোর্ড
          </Link>
        )}
        <Button variant="ghost" className="justify-start text-destructive hover:bg-destructive/10" onClick={() => signOut({ callbackUrl: "/" })}>
          <LogOut className="h-4 w-4" /> লগআউট
        </Button>
      </div>
    </div>
  );
}
