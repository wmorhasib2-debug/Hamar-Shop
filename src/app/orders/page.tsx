"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { taka } from "@/lib/utils";

const statusBn = { PENDING: "অপেক্ষমাণ", PROCESSING: "প্রসেসিং", COMPLETED: "সম্পন্ন", CANCELLED: "বাতিল" } as const;

function Orders() {
  const success = useSearchParams().get("success");
  const { data, isLoading, error } = trpc.order.mine.useQuery(undefined, { retry: false });
  if (error) return <p>অর্ডার দেখতে লগইন করুন।</p>;
  return (
    <div className="space-y-4">
      {success && <p className="rounded-md bg-muted p-3 font-medium text-primary">অর্ডার সফল হয়েছে। আমরা শীঘ্রই যোগাযোগ করব।</p>}
      <h1 className="text-2xl font-bold">আমার অর্ডার</h1>
      {isLoading ? <p>লোড হচ্ছে…</p> : !data?.length ? <p className="text-muted-foreground">এখনো কোনো অর্ডার নেই।</p> :
        data.map((o) => (
          <Card key={o.id} className="space-y-1 p-4">
            <div className="flex justify-between"><b>অর্ডার #{o.number}</b><span className="text-sm">{statusBn[o.status]}</span></div>
            {o.items.map((i) => <p key={i.id} className="text-sm text-muted-foreground">{i.name} × {i.qty}</p>)}
            <p className="text-sm">মোট: <b>{taka(o.total)}</b> (ক্যাশ অন ডেলিভারি)</p>
          </Card>
        ))}
    </div>
  );
}
export default function Page() { return <Suspense><Orders /></Suspense>; }
