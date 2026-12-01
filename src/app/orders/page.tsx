"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { taka } from "@/lib/utils";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/bd";

function Orders() {
  const success = useSearchParams().get("success");
  const { data, isLoading, error } = trpc.order.mine.useQuery(undefined, { retry: false });
  if (error) return <p>অর্ডার দেখতে লগইন করুন।</p>;
  return (
    <div className="space-y-4">
      {success && <p className="rounded-md bg-muted p-3 font-medium text-primary">অর্ডার সফল হয়েছে। আমরা শীঘ্রই যোগাযোগ করব।</p>}
      <h1 className="text-2xl font-bold">আমার অর্ডার</h1>
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <OrderSkeleton key={i} />)}
        </div>
      ) : !data?.length ? <p className="text-muted-foreground">এখনো কোনো অর্ডার নেই।</p> :
        data.map((o) => (
          <Card key={o.id} className="space-y-1 p-4">
            <div className="flex justify-between">
              <b>অর্ডার #{o.number}</b>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
            </div>
            {o.items.map((i) => {
              const variant = [i.size, i.color].filter(Boolean).join(" · ");
              return <p key={i.id} className="text-sm text-muted-foreground">{i.name}{variant ? ` (${variant})` : ""} × {i.qty}</p>;
            })}
            <p className="text-sm text-muted-foreground">{o.thana}, {o.zilla} — {o.address}</p>
            <p className="text-sm">মোট: <b>{taka(o.total)}</b> ({o.paid ? "পরিশোধিত" : "ক্যাশ অন ডেলিভারি"})</p>
          </Card>
        ))}
    </div>
  );
}

// একটি অর্ডার কার্ডের আকৃতির স্কেলিটন
function OrderSkeleton() {
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <Skeleton className="h-4 w-3/5" />
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-40" />
    </Card>
  );
}

export default function Page() { return <Suspense><Orders /></Suspense>; }
