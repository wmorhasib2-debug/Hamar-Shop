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
  const items = [
    ["নকশি কাঁথা", "nakshi-kantha", 3200, 8, 0], ["বাঁশের ঝুড়ি", "bamboo-basket", 450, 25, 0],
    ["জামদানি শাড়ি", "jamdani-saree", 6500, 5, 1], ["খাঁটি সরিষার তেল (১ লি.)", "mustard-oil", 380, 40, 2],
  ] as const;
  for (const [name, slug, price, stock, c] of items)
    await db.product.upsert({ where: { slug }, update: {}, create: { name, slug, price, stock, categoryId: cats[c].id, description: `${name} — সরাসরি কারিগরের কাছ থেকে।` } });
}
main().finally(() => db.$disconnect());
