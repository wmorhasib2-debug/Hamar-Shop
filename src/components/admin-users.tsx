"use client";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { taka } from "@/lib/utils";

type U = {
  id: string; name: string | null; email: string | null; image: string | null;
  phone: string | null; address: string | null; thana: string | null; zilla: string | null;
  isAdmin: boolean; orderCount: number; spent: number;
};

function UserCard({ u }: { u: U }) {
  const utils = trpc.useContext();
  const [error, setError] = useState<string | null>(null);
  const remove = trpc.admin.deleteUser.useMutation({
    onSuccess: () => utils.admin.users.invalidate(),
    onError: (e) => setError(e.message),
  });
  const initial = (u.name ?? u.email ?? "?").charAt(0).toUpperCase();
  return (
    <Card className="space-y-2 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-muted">
          {u.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={u.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-muted-foreground">{initial}</div>
          )}
        </div>
        <div className="min-w-40 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{u.name ?? "নাম নেই"}</p>
            {u.isAdmin && <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">অ্যাডমিন</span>}
          </div>
          <p className="text-sm text-muted-foreground">{u.email ?? "ইমেইল নেই"}</p>
          <p className="text-sm text-muted-foreground">
            {u.phone ?? "মোবাইল নেই"}
            {u.zilla ? ` · ${u.zilla}` : ""}
            {u.address ? ` · ${u.address}` : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">{u.orderCount}টি অর্ডার</p>
          <p className="text-sm font-medium text-primary">{taka(u.spent)}</p>
        </div>
        <Button size="sm" variant="destructive" disabled={remove.isLoading || u.isAdmin}
          onClick={() => { if (confirm(`"${u.name ?? u.email}" ইউজারটি মুছবেন?`)) remove.mutate({ id: u.id }); }}>
          মুছুন
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </Card>
  );
}

export function AdminUsers() {
  const [q, setQ] = useState("");
  const users = trpc.admin.users.useQuery({ q: q || undefined }, { retry: false });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-bold">ইউজার</h2>
        <span className="text-sm text-muted-foreground">{users.data ? `মোট ${users.data.length} জন` : ""}</span>
      </div>
      <Input placeholder="নাম / ইমেইল / মোবাইল দিয়ে খুঁজুন…" value={q} onChange={(e) => setQ(e.target.value)} />
      {users.isLoading ? <p className="text-muted-foreground">লোড হচ্ছে…</p>
        : !users.data?.length ? <p className="text-muted-foreground">কোনো ইউজার পাওয়া যায়নি।</p>
        : <div className="space-y-3">{users.data.map((u) => <UserCard key={u.id} u={u} />)}</div>}
    </div>
  );
}
