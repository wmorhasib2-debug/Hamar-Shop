"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button, buttonVariants } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { Skeleton, ProductCardSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type P = { id: string; slug: string; name: string; price: number; stock: number; image: string | null; discount: number; categoryId: string };

// অ্যাডমিন কিছু না দিলে এই ডিফল্ট লেখাগুলো দেখানো হবে
const D: Record<string, string> = {
  hero_badge: "🇧🇩 সারা বাংলাদেশে ক্যাশ অন ডেলিভারি",
  hero_title: "কারিগরের হাত থেকে সরাসরি আপনার ঘরে",
  hero_subtitle: "পণ্য হাতে পেয়ে টাকা দিন — কোনো অগ্রিম লাগবে না।",
  section_top_title: "🔥 টপ সেল",
  section_new_title: "✨ নতুন এসেছে",
  section_discount_title: "🏷️ ডিসকাউন্ট অফার",
};
const txt = (s: Record<string, string> | undefined, k: string) => s?.[k]?.trim() || D[k];

const TRUST = [
  { icon: "🚚", title: "দ্রুত ডেলিভারি", sub: "ঢাকায় ৳৬০ · বাইরে ৳১২০" },
  { icon: "💵", title: "ক্যাশ অন ডেলিভারি", sub: "পণ্য হাতে পেয়ে টাকা" },
  { icon: "🔄", title: "সহজ রিটার্ন", sub: "পছন্দ না হলে ফেরত" },
  { icon: "✅", title: "খাঁটি পণ্য", sub: "সরাসরি কারিগরের কাছ থেকে" },
];

export default function Home() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const [idx, setIdx] = useState(0);

  const slides = trpc.storefront.slides.useQuery();
  const settings = trpc.storefront.settings.useQuery();
  const sections = trpc.storefront.sections.useQuery();
  const cats = trpc.product.categories.useQuery();
  const products = trpc.product.list.useQuery({ q: q || undefined, category });

  // হেডার থেকে সার্চ করলে সাথে সাথে ফিল্টার হবে (একই পেজে থাকলেও)
  useEffect(() => {
    const onSearch = (e: Event) => {
      setQ((e as CustomEvent<string>).detail ?? "");
      setCategory(undefined);
    };
    window.addEventListener("hh:search", onSearch);
    return () => window.removeEventListener("hh:search", onSearch);
  }, []);

  // সরাসরি লিংকে (?q= / ?category=) এলে সেটা ধরার জন্য
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const c = sp.get("category");
    if (c) setCategory(c);
    const s = sp.get("q");
    if (s) setQ(s);
  }, []);

  // সার্চের শব্দটা মুছে দিই (লিংক থেকেও সরিয়ে দিই, যাতে রিফ্রেশে ফিরে না আসে)
  const clearSearch = () => {
    setQ("");
    const url = new URL(window.location.href);
    url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  };

  const list = slides.data ?? [];
  const go = (n: number) => setIdx((i) => (i + n + (list.length || 1)) % (list.length || 1));
  // স্লাইড থাকলে প্রতি ৫ সেকেন্ডে নিজে নিজে বদলাবে
  useEffect(() => {
    if (list.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % list.length), 5000);
    return () => clearInterval(t);
  }, [list.length]);
  useEffect(() => { if (idx >= list.length) setIdx(0); }, [list.length, idx]);

  const catId = cats.data?.find((c) => c.slug === category)?.id;
  const inCat = (arr: P[] | undefined) => (catId ? (arr ?? []).filter((p) => p.categoryId === catId) : arr ?? []);

  const top = inCat(sections.data?.topSale);
  const fresh = inCat(sections.data?.newArrived);
  const off = inCat(sections.data?.discount);

  return (
    <div className="space-y-10">
      {/* ---------- হিরো ক্যারোসেল ---------- */}
      {slides.isLoading ? (
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
          <div className="skeleton aspect-[2/1] w-full sm:h-[440px] sm:aspect-auto" />
          <div className="absolute inset-0 flex flex-col justify-end gap-2 p-4 sm:gap-3 sm:p-10">
            <Skeleton className="h-6 w-40 rounded-full" />
            <Skeleton className="h-7 w-3/4 max-w-2xl sm:h-12" />
            <Skeleton className="h-4 w-1/2 max-w-xl" />
            <Skeleton className="h-9 w-40 sm:h-11" />
          </div>
        </section>
      ) : list.length > 0 ? (
        <section className="relative">
          <div className="relative aspect-[2/1] w-full overflow-hidden rounded-3xl border border-border bg-card shadow-xl sm:aspect-auto sm:h-[440px]">
            {list.map((s, i) => (
              <div key={s.id} className={cn(
                // মোবাইল ও ডেস্কটপ — দুই জায়গাতেই স্লাইড উপর-উপর, লেখা ছবির উপর
                "absolute inset-0 sm:transition-opacity sm:duration-700",
                i === idx ? "opacity-100" : "pointer-events-none opacity-0"
              )}>
                {s.image ? (
                  <>
                    {/* ছবিটা যেন না কাটে: পেছনে একই ছবির ঝাপসা কপি, উপরে আসল ছবি পুরোটা */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.image} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover blur-xl sm:hidden" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.image} alt={s.title} className="absolute inset-0 h-full w-full object-contain sm:object-cover" />
                  </>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/70" />
                )}
                {/* হালকা কালো ছায়া — ছবিটা একটু গাঢ় হবে, লেখা স্পষ্ট পড়া যাবে */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                {/* লেখা — ছবির উপর, নিচে বাঁ দিকে */}
                <div className="absolute inset-0 flex flex-col justify-end gap-2 p-4 sm:gap-3 sm:p-10">
                  {s.badge && <span className="w-fit rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground shadow sm:px-3 sm:py-1 sm:text-xs sm:shadow-lg">{s.badge}</span>}
                  <h1 className="line-clamp-2 text-lg font-extrabold leading-tight text-white drop-shadow-md sm:max-w-2xl sm:text-5xl sm:leading-tight">{s.title}</h1>
                  {s.subtitle && <p className="line-clamp-2 text-sm text-white/85 sm:max-w-xl sm:text-lg">{s.subtitle}</p>}
                  <Link href={s.ctaHref || "/"} className={cn(buttonVariants({ size: "sm" }), "w-fit bg-accent text-accent-foreground hover:bg-accent/90 sm:h-11 sm:px-8 sm:text-base")}>
                    {s.ctaText || "কেনাকাটা করুন"}
                  </Link>
                </div>
              </div>
            ))}
            {list.length > 1 && (
              // তীর ও ডট পুরো কার্ডজুড়ে
              <div className="pointer-events-none absolute inset-0">
                <button aria-label="আগের স্লাইড" onClick={() => go(-1)}
                  className="pointer-events-auto absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur transition hover:bg-black/70">‹</button>
                <button aria-label="পরের স্লাইড" onClick={() => go(1)}
                  className="pointer-events-auto absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur transition hover:bg-black/70">›</button>
                <div className="pointer-events-auto absolute bottom-3 right-4 flex gap-2">
                  {list.map((s, i) => (
                    <button key={s.id} aria-label={`স্লাইড ${i + 1}`} onClick={() => setIdx(i)}
                      className={cn("h-2 rounded-full transition-all", i === idx ? "w-6 bg-accent" : "w-2 bg-white/60 hover:bg-white")} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/70 p-8 shadow-xl sm:p-12">
          <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground shadow">
            {txt(settings.data, "hero_badge")}
          </span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight text-white drop-shadow-md sm:text-5xl">{txt(settings.data, "hero_title")}</h1>
          <p className="mt-3 max-w-xl text-white/85 sm:text-lg">{txt(settings.data, "hero_subtitle")}</p>
        </section>
      )}

      {/* ---------- ট্রাস্ট ব্যাজ ---------- */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TRUST.map((t) => (
          <div key={t.title} className="rounded-xl border border-border bg-card p-3 text-center shadow-sm">
            <div className="text-2xl">{t.icon}</div>
            <p className="mt-1 text-sm font-semibold">{t.title}</p>
            <p className="text-xs text-muted-foreground">{t.sub}</p>
          </div>
        ))}
      </section>

      {/* ---------- ক্যাটাগরি ফিল্টার (app bar-এর "ক্যাটাগরি" ট্যাব এখানে স্ক্রল করে) ---------- */}
      <section id="categories" className="scroll-mt-24 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-muted-foreground">ক্যাটাগরি:</span>
          <Button size="sm" variant={category ? "outline" : "default"} onClick={() => setCategory(undefined)}>সব</Button>
          {cats.isLoading
            ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-8 w-20 rounded-md" />)
            : cats.data?.map((c) => (
                <Button key={c.id} size="sm" variant={category === c.slug ? "default" : "outline"} onClick={() => setCategory(c.slug)}>{c.name}</Button>
              ))}
        </div>
      </section>

      <Showcase title={txt(settings.data, "section_top_title")} sub="সবচেয়ে বেশি বিক্রি হওয়া পণ্য" items={top} loading={sections.isLoading} />
      <Showcase title={txt(settings.data, "section_new_title")} sub="সদ্য যোগ হওয়া নতুন সম্ভার" items={fresh} loading={sections.isLoading} />
      <Showcase title={txt(settings.data, "section_discount_title")} sub="সীমিত সময়ের বিশেষ ছাড়" items={off} loading={sections.isLoading} />

      {/* ---------- সব পণ্য (সার্চ হেডারে থাকে) ---------- */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold sm:text-2xl">🛍️ সব পণ্য</h2>
          {q && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm">
              “{q}”
              <button onClick={clearSearch} aria-label="সার্চ মুছুন" className="text-muted-foreground hover:text-foreground">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
        </div>
        {products.isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : !products.data?.length ? <p className="text-muted-foreground">কোনো পণ্য পাওয়া যায়নি। অন্য শব্দে খুঁজুন।</p>
          : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{products.data.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </section>
    </div>
  );
}

// একটি শোকেস সেকশন — টপ সেল / নতুন / ডিসকাউন্ট
function Showcase({ title, sub, items, loading }: { title: string; sub: string; items: P[]; loading?: boolean }) {
  if (loading) {
    return (
      <section className="space-y-3">
        <div className="space-y-2 border-b border-border pb-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-56" />
        </div>
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-40 shrink-0 sm:w-52"><ProductCardSkeleton /></div>
          ))}
        </div>
      </section>
    );
  }
  if (!items.length) return null;
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-3 border-b border-border pb-2">
        <div>
          <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
          <p className="text-sm text-muted-foreground">{sub}</p>
        </div>
      </div>
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((p) => (
          <div key={p.id} className="w-40 shrink-0 sm:w-52"><ProductCard p={p} /></div>
        ))}
      </div>
    </section>
  );
}
