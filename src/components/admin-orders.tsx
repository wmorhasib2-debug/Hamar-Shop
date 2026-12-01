"use client";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { taka } from "@/lib/utils";
import { ORDER_STATUSES, STATUS_LABEL, STATUS_STYLE, type OrderStatus } from "@/lib/bd";

type Item = { id: string; name: string; price: number; qty: number; size: string | null; color: string | null };
type Order = {
  id: string; number: number; name: string; phone: string; address: string; thana: string; zilla: string;
  shipping: number; subtotal: number; total: number; paid: boolean; note: string | null;
  status: OrderStatus; createdAt: Date | string; items: Item[];
};

const selectClass = "h-9 rounded-md border border-border bg-background px-2 text-sm";

function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-xl font-bold ${tone ?? ""}`}>{value}</p>
    </Card>
  );
}

function OrderRow({ o }: { o: Order }) {
  const utils = trpc.useContext();
  const [open, setOpen] = useState(o.status === "PENDING");
  const [note, setNote] = useState(o.note ?? "");
  const setStatus = trpc.admin.setStatus.useMutation({ onSuccess: () => utils.admin.orders.invalidate() });
  const setPaid = trpc.admin.setPaid.useMutation({ onSuccess: () => utils.admin.orders.invalidate() });
  const saveNote = trpc.admin.setNote.useMutation({ onSuccess: () => utils.admin.orders.invalidate() });
  const date = new Date(o.createdAt).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" });

  return (
    <Card className="space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <b>#{o.number}</b>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${o.paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
              {o.paid ? "পরিশোধিত" : "ক্যাশ বাকি"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
        <select className={selectClass} value={o.status} aria-label="স্ট্যাটাস"
          onChange={(e) => setStatus.mutate({ id: o.id, status: e.target.value as OrderStatus })}>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>

      <div className="grid gap-1 text-sm sm:grid-cols-2">
        <p><span className="text-muted-foreground">নাম: </span>{o.name}</p>
        <p>
          <span className="text-muted-foreground">মোবাইল: </span>
          <a href={`tel:${o.phone}`} className="text-primary underline">{o.phone}</a>
          <a href={`https://wa.me/88${o.phone}`} target="_blank" rel="noreferrer" className="ml-2 text-primary underline">হোয়াটসঅ্যাপ</a>
        </p>
        <p className="sm:col-span-2"><span className="text-muted-foreground">ঠিকানা: </span>{o.address}, {o.thana}, {o.zilla}</p>
        {o.note && <p className="sm:col-span-2 text-amber-700"><span className="text-muted-foreground">গ্রাহকের নোট: </span>{o.note}</p>}
      </div>

      <button type="button" className="text-sm text-primary underline" onClick={() => setOpen(!open)}>
        {open ? "পণ্যের তালিকা লুকান" : "পণ্যের তালিকা দেখান"}
      </button>
      {open && (
        <div className="space-y-1 border-t border-border pt-2">
          {o.items.map((i) => {
            const variant = [i.size, i.color].filter(Boolean).join(" · ");
            return <div key={i.id} className="flex justify-between text-sm"><span>{i.name}{variant ? ` (${variant})` : ""} × {i.qty}</span><span>{taka(i.price * i.qty)}</span></div>;
          })}
          <div className="flex justify-between text-sm text-muted-foreground"><span>ডেলিভারি চার্জ</span><span>{taka(o.shipping)}</span></div>
          <div className="flex justify-between font-semibold"><span>মোট</span><span>{taka(o.total)}</span></div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <Button size="sm" variant={o.paid ? "default" : "outline"} onClick={() => setPaid.mutate({ id: o.id, paid: !o.paid })}>
          {o.paid ? "ক্যাশ পেয়েছি" : "ক্যাশ পাইনি"}
        </Button>
        <Input className="w-56" placeholder="অ্যাডমিন নোট…" value={note} onChange={(e) => setNote(e.target.value)}
          onBlur={() => { if (note !== (o.note ?? "")) saveNote.mutate({ id: o.id, note }); }} />
      </div>
    </Card>
  );
}

export function AdminOrders() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<OrderStatus | undefined>();
  const stats = trpc.admin.stats.useQuery(undefined, { retry: false });
  const orders = trpc.admin.orders.useQuery({ q: q || undefined, status }, { retry: false });
  const s = stats.data;
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">অর্ডার</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="মোট অর্ডার" value={s ? String(s.totalOrders) : "—"} />
        <Stat label="নতুন" value={s ? String(s.pending) : "—"} tone="text-amber-600" />
        <Stat label="ডেলিভার্ড" value={s ? String(s.delivered) : "—"} tone="text-green-600" />
        <Stat label="বাতিল / ফেরত" value={s ? String(s.cancelled) : "—"} tone="text-red-600" />
        <Stat label="ক্যাশ বাকি" value={s ? String(s.unpaid) : "—"} tone="text-amber-600" />
        <Stat label="আদায়" value={s ? taka(s.collected) : "—"} tone="text-primary" />
      </div>
      <Input placeholder="নাম / মোবাইল / অর্ডার নম্বর / এলাকা দিয়ে খুঁজুন…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={!status ? "default" : "outline"} onClick={() => setStatus(undefined)}>সব</Button>
        {ORDER_STATUSES.map((st) => (
          <Button key={st} size="sm" variant={status === st ? "default" : "outline"} onClick={() => setStatus(st)}>{STATUS_LABEL[st]}</Button>
        ))}
      </div>
      {orders.isLoading ? <p className="text-muted-foreground">লোড হচ্ছে…</p>
        : !orders.data?.length ? <p className="text-muted-foreground">কোনো অর্ডার পাওয়া যায়নি।</p>
        : <div className="space-y-3">{orders.data.map((o) => <OrderRow key={o.id} o={o} />)}</div>}
    </div>
  );
}
