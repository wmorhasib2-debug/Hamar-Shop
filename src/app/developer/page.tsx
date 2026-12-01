import type { Metadata } from "next";
import {
  Code2, Phone, MessageCircle, Smartphone, ShoppingCart, LayoutDashboard,
  Zap, Search, ShieldCheck, Check, ArrowRight,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { taka, cn } from "@/lib/utils";

const PHONE_DISPLAY = "01740-261643";
const PHONE_TEL = "tel:+8801740261643";
const WHATSAPP = "https://wa.me/8801740261643";

export const metadata: Metadata = {
  title: "ওয়েবসাইট ডেভেলপমেন্ট সার্ভিস — Md Mishrat Hossain",
  description: "আপনার ব্যবসার জন্য আধুনিক, রেসপন্সিভ ও সাশ্রয়ী ওয়েবসাইট। ই-কমার্স, ক্যাশ অন ডেলিভারি, অ্যাডমিন প্যানেলসহ। যোগাযোগ: 01740-261643",
};

const HIGHLIGHTS = [
  { k: "১০০%", v: "মোবাইল রেসপন্সিভ" },
  { k: "সাশ্রয়ী", v: "বাজেট-বান্ধব প্যাকেজ" },
  { k: "কাস্টম", v: "আপনার ব্র্যান্ড অনুযায়ী" },
  { k: "সাপোর্ট", v: "ডেলিভারির পরও সহায়তা" },
];

const FEATURES = [
  { icon: Smartphone, title: "রেসপন্সিভ ডিজাইন", sub: "মোবাইল, ট্যাব ও ডেস্কটপে নিখুঁত দেখায়।" },
  { icon: ShoppingCart, title: "অর্ডার ও ডেলিভারি", sub: "কার্ট, ক্যাশ অন ডেলিভারি চেকআউট ও অর্ডার ট্র্যাকিং।" },
  { icon: LayoutDashboard, title: "অ্যাডমিন প্যানেল", sub: "প্রোডাক্ট, ব্যানার, ইউজার ও সেটিং নিজেই নিয়ন্ত্রণ করুন।" },
  { icon: Zap, title: "দ্রুত ও মসৃণ", sub: "আধুনিক প্রযুক্তিতে তৈরি, লোডিং হয় ঝটপট।" },
  { icon: Search, title: "SEO-ফ্রেন্ডলি", sub: "গুগলে সহজে খুঁজে পাওয়ার মতো সাজানো।" },
  { icon: ShieldCheck, title: "নিরাপদ ও নির্ভরযোগ্য", sub: "সুরক্ষিত ডেটা ও ব্যাকআপ ব্যবস্থা।" },
];

const PACKAGES = [
  {
    name: "স্টার্টার",
    price: 10000,
    plus: false,
    tagline: "ছোট ব্যবসা বা ল্যান্ডিং পেজের জন্য",
    features: ["৫ পেজের ওয়েবসাইট", "মোবাইল রেসপন্সিভ ডিজাইন", "কন্টাক্ট ফর্ম", "বেসিক SEO", "সোশ্যাল মিডিয়া লিংক"],
    popular: false,
  },
  {
    name: "ই-কমার্স",
    price: 20000,
    plus: false,
    tagline: "ঠিক এই শপটির মতো অনলাইন স্টোর",
    features: [
      "আনলিমিটেড প্রোডাক্ট ও ক্যাটাগরি",
      "কার্ট ও ক্যাশ অন ডেলিভারি চেকআউট",
      "অর্ডার ও স্টক ম্যানেজমেন্ট",
      "সম্পূর্ণ অ্যাডমিন প্যানেল",
      "মোবাইল অ্যাপ-স্টাইল নেভিগেশন",
      "সার্চ ও ব্যানার/ক্যারোসেল",
      "ডোমেইন ও হোস্টিং সেটআপ",
    ],
    popular: true,
  },
  {
    name: "প্রিমিয়াম",
    price: 30000,
    plus: false,
    tagline: "কাস্টম ও বড় পরিসরের ব্যবসার জন্য",
    features: ["ই-কমার্সের সবকিছু", "bKash / SSLCommerz পেমেন্ট গেটওয়ে", "কাস্টম UI ডিজাইন", "সেলস রিপোর্ট ও ড্যাশবোর্ড", "মাল্টি-ভেন্ডর (প্রয়োজনে)", "প্রায়োরিটি সাপোর্ট"],
    popular: false,
  },
];

const STEPS = [
  { n: "০১", t: "আলোচনা", d: "আপনার প্রয়োজন ও বাজেট বুঝে নেওয়া।" },
  { n: "০২", t: "ডিজাইন", d: "পছন্দের লেআউট ও ডিজাইন চূড়ান্ত করা।" },
  { n: "০৩", t: "ডেভেলপমেন্ট", d: "কোডিং, টেস্টিং ও আপনার রিভিউ।" },
  { n: "০৪", t: "ডেলিভারি", d: "হোস্টিং সেটআপ ও সম্পূর্ণ হ্যান্ডওভার।" },
];

export default function DeveloperPage() {
  return (
    <div className="space-y-12">
      {/* হিরো */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-primary/80 p-8 text-primary-foreground shadow-xl sm:p-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-primary-foreground/10 blur-3xl" />
        <span className="relative inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
          <Code2 className="h-3.5 w-3.5" /> প্রফেশনাল ওয়েব ডেভেলপমেন্ট
        </span>
        <h1 className="relative mt-4 max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl">
          আপনার ব্যবসার জন্য আধুনিক ও প্রফেশনাল ওয়েবসাইট
        </h1>
        <p className="relative mt-3 max-w-2xl text-primary-foreground/80 sm:text-lg">
          দ্রুত, মোবাইল-ফ্রেন্ডলি ও সার্চ-বান্ধব ওয়েবসাইট — ঠিক এই শপটির মতো। ক্যাশ অন ডেলিভারি, অর্ডার ম্যানেজমেন্ট ও সম্পূর্ণ অ্যাডমিন প্যানেলসহ।
        </p>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <a href={PHONE_TEL} className={cn(buttonVariants({ size: "lg" }), "bg-accent text-accent-foreground hover:bg-accent/90")}>
            <Phone className="h-4 w-4" /> কল করুন: {PHONE_DISPLAY}
          </a>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10")}>
            <MessageCircle className="h-4 w-4" /> WhatsApp-এ মেসেজ
          </a>
        </div>
      </section>

      {/* হাইলাইট স্ট্রিপ */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {HIGHLIGHTS.map((h) => (
          <div key={h.v} className="rounded-xl border border-border bg-card p-4 text-center shadow-sm">
            <div className="text-lg font-extrabold text-primary">{h.k}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{h.v}</div>
          </div>
        ))}
      </section>

      {/* ফিচার */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold">যা যা থাকবে</h2>
          <p className="text-sm text-muted-foreground">একটি সম্পূর্ণ ওয়েবসাইটে যা যা প্রয়োজন — সবই একসাথে।</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="space-y-2 p-4 shadow-sm">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.sub}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* প্রাইসিং */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold">প্রাইসিং প্যাকেজ</h2>
          <p className="text-sm text-muted-foreground">বাংলাদেশের বাজারের কথা মাথায় রেখে সাশ্রয়ী মূল্য।</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {PACKAGES.map((p) => (
            <div
              key={p.name}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-card p-5 shadow-sm",
                p.popular ? "border-primary ring-2 ring-primary" : "border-border"
              )}
            >
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-0.5 text-[11px] font-bold text-accent-foreground shadow">
                  সবচেয়ে জনপ্রিয়
                </span>
              )}
              <h3 className="text-lg font-bold">{p.name}</h3>
              <p className="text-xs text-muted-foreground">{p.tagline}</p>
              <div className="mt-3 flex items-end gap-1">
                <span className="text-3xl font-extrabold text-primary">{taka(p.price)}</span>
                {p.plus && <span className="pb-1 text-sm text-muted-foreground">থেকে</span>}
              </div>
              <ul className="mt-4 flex-1 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>
              <a
                href={PHONE_TEL}
                className={cn(
                  buttonVariants({}),
                  "mt-5 w-full",
                  p.popular ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border bg-background hover:bg-muted"
                )}
              >
                অর্ডার করুন <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          * মূল্য নির্দেশক (indicative)। ডোমেইন ও হোস্টিং খরচ আলাদা। কাজ শুরুতে ৫০% অগ্রিম, বাকিটা ডেলিভারির সময়।
        </p>
      </section>

      {/* কাজের ধাপ */}
      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold">কীভাবে কাজ হয়</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="text-2xl font-extrabold text-accent">{s.n}</div>
              <h3 className="mt-1 font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* যোগাযোগ */}
      <section className="overflow-hidden rounded-3xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
        <h2 className="text-2xl font-extrabold sm:text-3xl">আজই শুরু করুন</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
          আপনার আইডিয়া শুনে বাজেট অনুযায়ী সেরা সমাধান দেব। এখনই কল বা WhatsApp করুন।
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a href={PHONE_TEL} className={cn(buttonVariants({ size: "lg" }), "bg-primary text-primary-foreground hover:bg-primary/90")}>
            <Phone className="h-4 w-4" /> {PHONE_DISPLAY}
          </a>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        </div>
        <p className="mt-4 text-sm font-semibold text-primary">Md Mishrat Hossain — ওয়েব ডেভেলপার</p>
      </section>
    </div>
  );
}
