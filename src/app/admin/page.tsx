"use client";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { taka } from "@/lib/utils";
import { AdminProducts } from "@/components/admin-products";

const STATUSES = { PENDING: "অপেক্ষমাণ", PROCESSING: "প্রসেসিং", COMPLETED: "সম্পন্ন", CANCELLED: "বাতিল" } as const;

export default function Admin() {
  const utils = trpc.useContext();
  const orders = trpc.admin.orders.useQuery(undefined, { retry: false });
  const setStatus = trpc.admin.setStatus.useMutation({ onSuccess: () => utils.admin.orders.invalidate() });
  if (orders.error) return <p>এই পেজ শুধু অ্যাডমিনের জন্য।</p>;
  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">অর্ডার</h1>
        {orders.data?.map((o) => (
          <Card key={o.id} className="space-y-1 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <b>#{o.number} · {o.name} · {o.phone}</b>
              <select className="h-9 rounded-md border border-border bg-background px-2 text-sm" value={o.status}
                onChange={(e) => setStatus.mutate({ id: o.id, status: e.target.value as keyof typeof STATUSES })}>
                {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <p className="text-sm text-muted-foreground">{o.address} ({o.area === "dhaka" ? "ঢাকা" : "ঢাকার বাইরে"})</p>
            <p className="text-sm">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
            <p className="text-sm font-semibold">{taka(o.total)}</p>
          </Card>
        ))}
      </section>
      <AdminProducts />
    </div>
  );
}
