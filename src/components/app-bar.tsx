"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, ClipboardList, User, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";

// মোবাইলের জন্য নিচের অ্যাপ বার — ডেস্কটপে (md+) লুকানো থাকে
const NAV = [
  { href: "/", label: "হোম", icon: Home },
  { href: "/#categories", label: "ক্যাটাগরি", icon: LayoutGrid },
  { href: "/orders", label: "অর্ডার", icon: ClipboardList },
  { href: "/account", label: "প্রোফাইল", icon: User },
] as const;

export function AppBar() {
  const path = usePathname();
  const { count, setOpen } = useCart();
  // হোম শুধু ঠিক "/" হলে সক্রিয়; বাকিগুলো সেই পথের ভেতরে থাকলেও সক্রিয়
  const active = (href: string) => (href === "/" ? path === "/" : !href.includes("#") && path.startsWith(href));

  const item = ({ href, label, icon: Icon }: (typeof NAV)[number]) => {
    const on = active(href);
    return (
      <Link key={href} href={href} aria-label={label}
        className={cn("flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors",
          on ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
        <Icon className={cn("h-5 w-5", on && "stroke-[2.5]")} />
        {label}
      </Link>
    );
  };

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {NAV.slice(0, 2).map(item)}
        <button onClick={() => setOpen(true)} aria-label="কার্ট খুলুন"
          className="relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground">
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-2 -top-1.5 grid h-4 min-w-[1rem] place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </span>
          কার্ট
        </button>
        {NAV.slice(2).map(item)}
      </div>
    </nav>
  );
}
