"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { Button, buttonVariants } from "@/components/ui/button";

export function Header() {
  const { data } = useSession();
  const { count, setOpen } = useCart();
  const router = useRouter();
  const [q, setQ] = useState("");

  // লিংকে ?q= থাকলে (হোম পেজে সার্চ করে এলে) ইনপুটেও সেটা দেখাই
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get("q") ?? ""); }, []);

  // এন্টার দিলে হোম পেজে গিয়ে ওই শব্দে সার্চ চলে
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    // হোম পেজ আগে থেকেই খোলা থাকলে URL বদলালেও সেটা টের পায় না, তাই ইভেন্টও পাঠাই
    window.dispatchEvent(new CustomEvent<string>("hh:search", { detail: term }));
    router.push(term ? `/?q=${encodeURIComponent(term)}` : "/");
  };

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4 sm:gap-3">
        <Link href="/" className="shrink-0 text-lg font-bold text-primary">হামার হাট</Link>

        {/* সব ডিভাইসে পণ্য সার্চ — মোবাইলে খালি জায়গাটা এটাই ভরে দেয় */}
        <form onSubmit={submit} role="search" className="relative min-w-0 flex-1 md:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="পণ্য খুঁজুন…"
            aria-label="পণ্য খুঁজুন"
            className="h-9 w-full rounded-full border border-border bg-muted/60 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </form>

        {/* মোবাইলে নেভিগেশন নিচের অ্যাপ বারে; এখানে শুধু ডেস্কটপে দেখাই */}
        <nav className="hidden items-center gap-1 md:flex">
          {data?.user.isAdmin && <Link href="/admin" className={buttonVariants({ variant: "ghost", size: "sm" })}>অ্যাডমিন</Link>}
          {data ? (
            <>
              <Link href="/orders" className={buttonVariants({ variant: "ghost", size: "sm" })}>আমার অর্ডার</Link>
              <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>লগআউট</Button>
            </>
          ) : (
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>লগইন</Link>
          )}
          <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label="কার্ট খুলুন">
            <ShoppingBag className="h-4 w-4" /> {count}
          </Button>
        </nav>
      </div>
    </header>
  );
}
