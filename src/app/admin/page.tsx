"use client";
import { trpc } from "@/lib/trpc";
import { AdminOrders } from "@/components/admin-orders";
import { AdminProducts } from "@/components/admin-products";

export default function Admin() {
  const guard = trpc.admin.stats.useQuery(undefined, { retry: false });
  if (guard.error) return <p>এই পেজ শুধু অ্যাডমিনের জন্য।</p>;
  return (
    <div className="space-y-10">
      <AdminOrders />
      <AdminProducts />
    </div>
  );
}
