"use client";
import { useState } from "react";
import { ClipboardList, Package, Tags, Users, LayoutDashboard } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { AdminOrders } from "@/components/admin-orders";
import { AdminProducts } from "@/components/admin-products";
import { AdminLanding } from "@/components/admin-landing";
import { AdminCategories } from "@/components/admin-categories";
import { AdminUsers } from "@/components/admin-users";

const TABS = [
  { id: "orders", label: "অর্ডার", icon: ClipboardList },
  { id: "products", label: "পণ্য", icon: Package },
  { id: "categories", label: "ক্যাটাগরি", icon: Tags },
  { id: "users", label: "ইউজার", icon: Users },
  { id: "landing", label: "ল্যান্ডিং পেজ", icon: LayoutDashboard },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function Admin() {
  const guard = trpc.admin.stats.useQuery(undefined, { retry: false });
  const [tab, setTab] = useState<TabId>("orders");
  if (guard.error) return <p>এই পেজ শুধু অ্যাডমিনের জন্য।</p>;
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-primary via-primary to-primary/70 p-6 text-primary-foreground shadow-lg">
        <h1 className="text-2xl font-bold sm:text-3xl">অ্যাডমিন ড্যাশবোর্ড</h1>
        <p className="mt-1 text-sm text-primary-foreground/85">অর্ডার, পণ্য, ক্যাটাগরি, ইউজার ও ল্যান্ডিং — সব এক জায়গায়</p>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1 shadow-sm">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cn("flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition",
                active ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      <div>
        {tab === "orders" && <AdminOrders />}
        {tab === "products" && <AdminProducts />}
        {tab === "categories" && <AdminCategories />}
        {tab === "users" && <AdminUsers />}
        {tab === "landing" && <AdminLanding />}
      </div>
    </div>
  );
}
