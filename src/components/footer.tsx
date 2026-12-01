import Link from "next/link";
import { Truck, ShieldCheck, Headphones } from "lucide-react";

const SHOP_LINKS = [
  { href: "/", label: "সব পণ্য" },
  { href: "/cart", label: "কার্ট" },
  { href: "/orders", label: "আমার অর্ডার" },
  { href: "/account", label: "আমার অ্যাকাউন্ট" },
];

const SERVICES = [
  { icon: Truck, title: "ক্যাশ অন ডেলিভারি", sub: "পণ্য হাতে পেয়ে টাকা দিন" },
  { icon: ShieldCheck, title: "খাঁটি ও নিরাপদ", sub: "সরাসরি কারিগরের কাছ থেকে" },
  { icon: Headphones, title: "সহায়তা", sub: "প্রতিদিন সকাল ৯টা – রাত ১০টা" },
];

export function Footer() {
  return (
    <footer className="mt-12 bg-primary text-primary-foreground">
      <div className="mx-auto max-w-5xl px-4 pb-28 pt-10 md:pb-10">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3">
          {/* ব্র্যান্ড */}
          <div className="space-y-3 sm:col-span-2 md:col-span-1">
            <Link href="/" className="text-lg font-extrabold tracking-tight">হামার হাট</Link>
            <p className="max-w-xs text-sm leading-relaxed text-primary-foreground/70">
              কারিগরের হাত থেকে সরাসরি আপনার ঘরে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।
            </p>
            <p className="text-sm font-medium text-accent">ঢাকায় ৳৬০ · বাইরে ৳১২০</p>
          </div>

          {/* দোকান */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wide text-primary-foreground/90">দোকান</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-primary-foreground">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* সেবা */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wide text-primary-foreground/90">সেবা</h3>
            <ul className="space-y-3 text-sm">
              {SERVICES.map((s) => (
                <li key={s.title} className="flex items-start gap-2.5">
                  <s.icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="text-primary-foreground/70">
                    <span className="block font-medium text-primary-foreground">{s.title}</span>
                    {s.sub}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* নিচের বার */}
        <div className="mt-8 flex flex-col items-center gap-2 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/70 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} হামার হাট · সর্বস্বত্ব সংরক্ষিত</p>
          <p>
            Developed by{" "}
            <Link href="/developer" className="font-semibold text-accent hover:underline">Md Mishrat Hossain</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
