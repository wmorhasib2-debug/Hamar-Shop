"use client";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { Button, buttonVariants } from "@/components/ui/button";

export function Header() {
  const { data } = useSession();
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-primary">হামার হাট</Link>
        <nav className="flex items-center gap-1">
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
