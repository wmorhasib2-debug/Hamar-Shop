"use client";
import { useEffect, useState, type FormEvent } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ImagePicker } from "@/components/admin-products";

// ল্যান্ডিং পেজের টেক্সট ফিল্ড — key অনুযায়ী সেভ হয়, খালি রাখলে ডিফল্ট দেখাবে
const TEXT_FIELDS: { key: string; label: string; placeholder: string }[] = [
  { key: "hero_badge", label: "হিরো ব্যাজ (উপরে ছোট টেক্সট)", placeholder: "🇧🇩 সারা বাংলাদেশে ক্যাশ অন ডেলিভারি" },
  { key: "hero_title", label: "হিরো হেডিং", placeholder: "কারিগরের হাত থেকে সরাসরি আপনার ঘরে" },
  { key: "hero_subtitle", label: "হিরো সাব-হেডিং", placeholder: "পণ্য হাতে পেয়ে টাকা দিন — কোনো অগ্রিম লাগবে না।" },
  { key: "section_top_title", label: "টপ সেল সেকশনের শিরোনাম", placeholder: "🔥 টপ সেল" },
  { key: "section_new_title", label: "নতুন এসেছে সেকশনের শিরোনাম", placeholder: "✨ নতুন এসেছে" },
  { key: "section_discount_title", label: "ডিসকাউন্ট সেকশনের শিরোনাম", placeholder: "🏷️ ডিসকাউন্ট অফার" },
];

const inputClass = "h-10 w-full rounded-md border border-border bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// ক্যারোসেল ছবির প্রস্তাবিত সাইজ — ডেস্কটপে প্রায় ৯৯২×৪৪০ px, তাই ~৯:৪ অনুপাত
const SLIDE_IMAGE_HINT =
  "প্রস্তাবিত ছবির সাইজ: ১৬০০ × ৭০০ px (ল্যান্ডস্কেপ, অনুপাত ~৯:৪)। মোবাইলে ছবি পুরোটা দেখানো হয় (কাটা পড়ে না) — দুই পাশে একই ছবির ঝাপসা অংশ বসে, তাই মূল বিষয়টি ছবির মাঝখানে রাখলে সবচেয়ে ভালো দেখায়। ফরম্যাট JPG/PNG/WebP, সাইজ ৫ MB-এর কম।";

function SettingsForm() {
  const utils = trpc.useContext();
  const settings = trpc.storefront.settings.useQuery();
  const [form, setForm] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (settings.data) setForm(settings.data); }, [settings.data]);
  const save = trpc.admin.saveSettings.useMutation({
    onSuccess: () => { utils.storefront.settings.invalidate(); setSaved(true); setTimeout(() => setSaved(false), 2000); },
  });
  return (
    <Card className="space-y-3 p-4">
      <div>
        <h3 className="font-semibold">হেডিং ও টেক্সট</h3>
        <p className="text-sm text-muted-foreground">খালি রাখলে ডিফল্ট লেখা দেখাবে।</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {TEXT_FIELDS.map((f) => (
          <label key={f.key} className="space-y-1 text-sm">
            <span className="text-muted-foreground">{f.label}</span>
            <input className={inputClass} placeholder={f.placeholder} value={form[f.key] ?? ""}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
          </label>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Button disabled={save.isLoading} onClick={() => save.mutate({ entries: form })}>
          {save.isLoading ? "সংরক্ষণ হচ্ছে…" : "টেক্সট সংরক্ষণ করুন"}
        </Button>
        {saved && <span className="text-sm text-primary">✓ সংরক্ষিত</span>}
      </div>
    </Card>
  );
}

type Slide = {
  id: string; title: string; subtitle: string; badge: string; image: string | null;
  ctaText: string; ctaHref: string; active: boolean; sort: number;
};

function NewSlideForm() {
  const utils = trpc.useContext();
  const [form, setForm] = useState({ title: "", subtitle: "", badge: "", ctaText: "", ctaHref: "" });
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const create = trpc.admin.createSlide.useMutation({
    onSuccess: () => { utils.admin.slides.invalidate(); utils.storefront.slides.invalidate(); setForm({ title: "", subtitle: "", badge: "", ctaText: "", ctaHref: "" }); setImage(null); setError(null); },
    onError: (e) => setError(e.message),
  });
  function submit(e: FormEvent) {
    e.preventDefault();
    if (form.title.trim().length < 2) { setError("শিরোনাম লিখুন"); return; }
    setError(null);
    create.mutate({ title: form.title, subtitle: form.subtitle || undefined, badge: form.badge || undefined, ctaText: form.ctaText || undefined, ctaHref: form.ctaHref || undefined, image });
  }
  return (
    <Card className="space-y-3 p-4">
      <h3 className="font-semibold">নতুন ক্যারোসেল স্লাইড</h3>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <input className={inputClass} placeholder="শিরোনাম (যেমন: ঈদ ধামাকা অফার)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className={inputClass} placeholder="ব্যাজ (যেমন: সীমিত সময়ের অফার)" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} />
        </div>
        <input className={inputClass} placeholder="সাব-টাইটেল (যেমন: ৫০% পর্যন্ত ছাড়!)" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <input className={inputClass} placeholder="বাটনের লেখা (যেমন: এখনই কিনুন)" value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} />
          <input className={inputClass} placeholder="বাটনের লিংক (যেমন: /?category=clothing)" value={form.ctaHref} onChange={(e) => setForm({ ...form, ctaHref: e.target.value })} />
        </div>
        <ImagePicker value={image} onChange={setImage} />
        <p className="text-xs text-muted-foreground">{SLIDE_IMAGE_HINT}</p>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={create.isLoading}>{create.isLoading ? "সংরক্ষণ হচ্ছে…" : "স্লাইড যোগ করুন"}</Button>
      </form>
    </Card>
  );
}

function SlideRow({ s }: { s: Slide }) {
  const utils = trpc.useContext();
  const [f, setF] = useState({ title: s.title, subtitle: s.subtitle, badge: s.badge, image: s.image, ctaText: s.ctaText, ctaHref: s.ctaHref });
  const [saved, setSaved] = useState(false);
  const update = trpc.admin.updateSlide.useMutation({
    onSuccess: () => { utils.admin.slides.invalidate(); utils.storefront.slides.invalidate(); setSaved(true); setTimeout(() => setSaved(false), 1500); },
  });
  const remove = trpc.admin.deleteSlide.useMutation({ onSuccess: () => { utils.admin.slides.invalidate(); utils.storefront.slides.invalidate(); } });
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button size="sm" variant={s.active ? "default" : "outline"} onClick={() => update.mutate({ id: s.id, active: !s.active })}>
            {s.active ? "সক্রিয়" : "নিষ্ক্রিয়"}
          </Button>
          {saved && <span className="text-xs text-primary">✓ সংরক্ষিত</span>}
        </div>
        <Button size="sm" variant="destructive" disabled={remove.isLoading}
          onClick={() => { if (confirm(`"${s.title}" স্লাইডটি মুছবেন?`)) remove.mutate({ id: s.id }); }}>মুছুন</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={inputClass} placeholder="শিরোনাম" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input className={inputClass} placeholder="ব্যাজ" value={f.badge} onChange={(e) => setF({ ...f, badge: e.target.value })} />
      </div>
      <input className={inputClass} placeholder="সাব-টাইটেল" value={f.subtitle} onChange={(e) => setF({ ...f, subtitle: e.target.value })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={inputClass} placeholder="বাটনের লেখা" value={f.ctaText} onChange={(e) => setF({ ...f, ctaText: e.target.value })} />
        <input className={inputClass} placeholder="বাটনের লিংক" value={f.ctaHref} onChange={(e) => setF({ ...f, ctaHref: e.target.value })} />
      </div>
      <ImagePicker value={f.image} onChange={(url) => setF({ ...f, image: url })} />
      <p className="text-xs text-muted-foreground">{SLIDE_IMAGE_HINT}</p>
      <Button size="sm" disabled={update.isLoading} onClick={() => update.mutate({ id: s.id, ...f })}>পরিবর্তন সংরক্ষণ</Button>
    </Card>
  );
}

export function AdminLanding() {
  const slides = trpc.admin.slides.useQuery(undefined, { retry: false });
  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-bold">ল্যান্ডিং পেজ</h2>
      <SettingsForm />
      <NewSlideForm />
      {slides.data?.length === 0 && <p className="text-sm text-muted-foreground">এখনো কোনো স্লাইড নেই। উপরে একটি যোগ করুন — স্লাইড না থাকলে হেডিং টেক্সট দেখানো হবে।</p>}
      {slides.data?.map((s) => <SlideRow key={s.id} s={s} />)}
    </div>
  );
}
