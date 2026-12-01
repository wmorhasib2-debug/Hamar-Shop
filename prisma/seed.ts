import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const ADMIN_EMAILS = ["mdmishrat13@gmail.com", "mdmishrat12@gmail.com", "wmorhasib2@gmail.com"];

async function main() {
  for (const email of ADMIN_EMAILS)
    await db.user.upsert({ where: { email }, update: {}, create: { email, name: email.split("@")[0] } });

  const cats = await Promise.all(
    [["হস্তশিল্প", "handicraft"], ["পোশাক", "clothing"], ["খাদ্যপণ্য", "food"]].map(([name, slug]) =>
      db.category.upsert({ where: { slug }, update: {}, create: { name, slug } })
    )
  );

  // ল্যান্ডিং পেজের টেক্সট ডিফল্ট (অ্যাডমিন পরে বদলাতে পারবেন)
  const settings: [string, string][] = [
    ["hero_badge", "🇧🇩 সারা বাংলাদেশে ক্যাশ অন ডেলিভারি"],
    ["hero_title", "কারিগরের হাত থেকে সরাসরি আপনার ঘরে"],
    ["hero_subtitle", "পণ্য হাতে পেয়ে টাকা দিন — কোনো অগ্রিম লাগবে না।"],
    ["section_top_title", "🔥 টপ সেল"],
    ["section_new_title", "✨ নতুন এসেছে"],
    ["section_discount_title", "🏷️ ডিসকাউন্ট অফার"],
  ];
  for (const [key, value] of settings)
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value } });

  // ডিফল্ট ক্যারোসেল স্লাইড — আগে থেকে থাকলে আর যোগ হবে না
  if ((await db.slide.count()) === 0) {
    await db.slide.createMany({
      data: [
        { title: "ঈদ ধামাকা অফার", subtitle: "নির্বাচিত পণ্যে ৫০% পর্যন্ত ছাড়!", badge: "সীমিত সময়ের অফার", ctaText: "এখনই কিনুন", ctaHref: "/", sort: 1 },
        { title: "কারিগরের হাতের ছোঁয়া", subtitle: "সরাসরি কারিগরের কাছ থেকে খাঁটি পণ্য", badge: "১০০% খাঁটি", ctaText: "কালেকশন দেখুন", ctaHref: "/", sort: 2 },
      ],
    });
  }

  const items = [
    { name: "নকশি কাঁথা", slug: "nakshi-kantha", price: 3200, stock: 8, c: 0, discount: 10, featured: true, isNew: false },
    { name: "বাঁশের ঝুড়ি", slug: "bamboo-basket", price: 450, stock: 25, c: 0, discount: 15, featured: false, isNew: true },
    { name: "জামদানি শাড়ি", slug: "jamdani-saree", price: 6500, stock: 5, c: 1, discount: 20, featured: true, isNew: true },
    { name: "খাঁটি সরিষার তেল (১ লি.)", slug: "mustard-oil", price: 380, stock: 40, c: 2, discount: 0, featured: false, isNew: true },
  ] as const;
  for (const it of items)
    await db.product.upsert({
      where: { slug: it.slug },
      update: { discount: it.discount, featured: it.featured, isNew: it.isNew },
      create: {
        name: it.name, slug: it.slug, price: it.price, stock: it.stock, categoryId: cats[it.c].id,
        description: `${it.name} — সরাসরি কারিগরের কাছ থেকে।`,
        discount: it.discount, featured: it.featured, isNew: it.isNew,
      },
    });
}

main().finally(() => db.$disconnect());
