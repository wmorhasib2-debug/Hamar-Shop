import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure, adminProcedure } from "../trpc";
import { ORDER_STATUSES, shippingFor } from "@/lib/bd";

const product = router({
  categories: publicProcedure.query(({ ctx }) => ctx.db.category.findMany({ orderBy: { name: "asc" } })),
  list: publicProcedure
    .input(z.object({ q: z.string().optional(), category: z.string().optional() }).optional())
    .query(({ ctx, input }) =>
      ctx.db.product.findMany({
        where: {
          ...(input?.q ? { name: { contains: input.q, mode: "insensitive" } } : {}),
          ...(input?.category ? { category: { slug: input.category } } : {}),
        },
        orderBy: { createdAt: "desc" },
      })
    ),
  bySlug: publicProcedure.input(z.string()).query(({ ctx, input }) =>
    ctx.db.product.findUnique({ where: { slug: input }, include: { category: true } })
  ),
});

const order = router({
  create: publicProcedure
    .input(z.object({
      name: z.string().min(2, "নাম লিখুন"),
      phone: z.string().regex(/^01[3-9]\d{8}$/, "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"),
      address: z.string().min(5, "সম্পূর্ণ ঠিকানা লিখুন"),
      thana: z.string().min(2, "থানা / উপজেলা লিখুন"),
      zilla: z.string().min(2, "জেলা নির্বাচন করুন"),
      note: z.string().max(500).optional(),
      items: z.array(z.object({
        productId: z.string(), qty: z.number().int().min(1).max(20),
        size: z.string().max(40).optional(), color: z.string().max(40).optional(),
      })).min(1),
    }))
    .mutation(({ ctx, input }) =>
      ctx.db.$transaction(async (tx) => {
        const products = await tx.product.findMany({ where: { id: { in: input.items.map((i) => i.productId) } } });
        let subtotal = 0;
        const lines = input.items.map((i) => {
          const p = products.find((x) => x.id === i.productId);
          if (!p) throw new TRPCError({ code: "NOT_FOUND", message: "পণ্য পাওয়া যায়নি" });
          subtotal += p.price * i.qty;
          return { productId: p.id, name: p.name, price: p.price, qty: i.qty, size: i.size || null, color: i.color || null };
        });
        for (const l of lines) {
          const r = await tx.product.updateMany({ where: { id: l.productId, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
          if (r.count === 0) throw new TRPCError({ code: "BAD_REQUEST", message: `"${l.name}" স্টকে যথেষ্ট নেই` });
        }
        const shipping = shippingFor(input.zilla);
        const userId = ctx.session?.user?.id;
        // লগইন থাকলে ঠিকানা সেভ করে রাখি, যাতে পরের বার আবার লিখতে না হয়
        if (userId) {
          await tx.user.update({
            where: { id: userId },
            data: { name: input.name, phone: input.phone, address: input.address, thana: input.thana, zilla: input.zilla },
          });
        }
        return tx.order.create({
          data: {
            userId: userId ?? null, name: input.name, phone: input.phone, address: input.address,
            thana: input.thana, zilla: input.zilla, note: input.note || null,
            shipping, subtotal, total: subtotal + shipping, items: { create: lines },
          },
        });
      })
    ),
  mine: protectedProcedure.query(({ ctx }) =>
    ctx.db.order.findMany({ where: { userId: ctx.user.id }, include: { items: true }, orderBy: { createdAt: "desc" } })
  ),
  myContact: protectedProcedure.query(async ({ ctx }) => {
    const select = { name: true, phone: true, address: true, thana: true, zilla: true } as const;
    const [u, last] = await Promise.all([
      ctx.db.user.findUnique({ where: { id: ctx.user.id }, select }),
      ctx.db.order.findFirst({ where: { userId: ctx.user.id }, orderBy: { createdAt: "desc" }, select }),
    ]);
    return {
      name: u?.name ?? last?.name ?? "", phone: u?.phone ?? last?.phone ?? "",
      address: u?.address ?? last?.address ?? "", thana: u?.thana ?? last?.thana ?? "", zilla: u?.zilla ?? last?.zilla ?? "",
    };
  }),
  // প্রোফাইল থেকে ডেলিভারি ঠিকানা বদলানো / যোগ করা
  updateContact: protectedProcedure
    .input(z.object({
      name: z.string().min(2, "নাম লিখুন"),
      phone: z.string().regex(/^01[3-9]\d{8}$/, "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"),
      address: z.string().min(5, "সম্পূর্ণ ঠিকানা লিখুন"),
      thana: z.string().min(2, "থানা / উপজেলা লিখুন"),
      zilla: z.string().min(2, "জেলা নির্বাচন করুন"),
    }))
    .mutation(async ({ ctx, input }) => {
      const u = await ctx.db.user.update({
        where: { id: ctx.user.id },
        data: input,
        select: { name: true, phone: true, address: true, thana: true, zilla: true },
      });
      // myContact-এর সাথে একই আকারে ফেরত দিই, যাতে ক্লায়েন্টে সরাসরি বসানো যায়
      return {
        name: u.name ?? "", phone: u.phone ?? "", address: u.address ?? "", thana: u.thana ?? "", zilla: u.zilla ?? "",
      };
    }),
});

// ল্যান্ডিং পেজের সব ডেটা — ক্যারোসেল স্লাইড, হেডিং টেক্সট ও সেকশনভিত্তিক পণ্য
const storefront = router({
  slides: publicProcedure.query(({ ctx }) =>
    ctx.db.slide.findMany({ where: { active: true }, orderBy: [{ sort: "asc" }, { createdAt: "asc" }] })
  ),
  settings: publicProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db.setting.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, string>;
  }),
  sections: publicProcedure.query(async ({ ctx }) => {
    const take = 12;
    const [topSale, newArrived, discount] = await Promise.all([
      ctx.db.product.findMany({ where: { featured: true }, orderBy: { createdAt: "desc" }, take }),
      ctx.db.product.findMany({ where: { isNew: true }, orderBy: { createdAt: "desc" }, take }),
      ctx.db.product.findMany({ where: { discount: { gt: 0 } }, orderBy: { discount: "desc" }, take }),
    ]);
    return { topSale, newArrived, discount };
  }),
});

const slugify = (s: string) =>
  s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";

const admin = router({
  stats: adminProcedure.query(async ({ ctx }) => {
    const grouped = await ctx.db.order.groupBy({ by: ["status"], _count: { _all: true }, _sum: { total: true } });
    const count = (s: string) => grouped.find((g) => g.status === s)?._count._all ?? 0;
    return {
      totalOrders: grouped.reduce((s, g) => s + g._count._all, 0),
      pending: count("PENDING"),
      delivered: count("DELIVERED"),
      cancelled: count("CANCELLED") + count("RETURNED"),
      unpaid: await ctx.db.order.count({ where: { paid: false, status: { notIn: ["CANCELLED", "RETURNED"] } } }),
      totalValue: grouped.reduce((s, g) => s + (g._sum.total ?? 0), 0),
      collected: grouped.filter((g) => g.status === "DELIVERED").reduce((s, g) => s + (g._sum.total ?? 0), 0),
    };
  }),
  orders: adminProcedure
    .input(z.object({ q: z.string().optional(), status: z.enum(ORDER_STATUSES).optional() }).optional())
    .query(({ ctx, input }) => {
      const q = input?.q?.trim();
      return ctx.db.order.findMany({
        where: {
          ...(input?.status ? { status: input.status } : {}),
          ...(q ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
              { address: { contains: q, mode: "insensitive" } },
              { thana: { contains: q } },
              { zilla: { contains: q } },
              ...(/^\d+$/.test(q) ? [{ number: Number(q) }] : []),
            ],
          } : {}),
        },
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: 200,
      });
    }),
  setStatus: adminProcedure
    .input(z.object({ id: z.string(), status: z.enum(ORDER_STATUSES) }))
    .mutation(({ ctx, input }) => ctx.db.order.update({ where: { id: input.id }, data: { status: input.status } })),
  setPaid: adminProcedure
    .input(z.object({ id: z.string(), paid: z.boolean() }))
    .mutation(({ ctx, input }) => ctx.db.order.update({ where: { id: input.id }, data: { paid: input.paid } })),
  setNote: adminProcedure
    .input(z.object({ id: z.string(), note: z.string().max(500) }))
    .mutation(({ ctx, input }) => ctx.db.order.update({ where: { id: input.id }, data: { note: input.note || null } })),
  products: adminProcedure.query(({ ctx }) =>
    ctx.db.product.findMany({ orderBy: { name: "asc" }, include: { category: true } })
  ),
  setStock: adminProcedure
    .input(z.object({ id: z.string(), stock: z.number().int().min(0) }))
    .mutation(({ ctx, input }) => ctx.db.product.update({ where: { id: input.id }, data: { stock: input.stock } })),
  createProduct: adminProcedure
    .input(z.object({
      name: z.string().min(2), price: z.number().int().min(0), stock: z.number().int().min(0),
      categoryId: z.string(), description: z.string().max(2000).optional(), image: z.string().url().nullish(),
      images: z.array(z.string().url()).max(8).optional(),
      sizes: z.array(z.string().max(40)).max(20).optional(),
      colors: z.array(z.string().max(40)).max(20).optional(),
      discount: z.number().int().min(0).max(90).optional(), featured: z.boolean().optional(), isNew: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const root = slugify(input.name);
      let slug = root;
      for (let n = 2; await ctx.db.product.findUnique({ where: { slug } }); n++) slug = `${root}-${n}`;
      return ctx.db.product.create({
        data: {
          ...input, slug, description: input.description ?? "", image: input.image ?? null,
          images: input.images ?? [], sizes: input.sizes ?? [], colors: input.colors ?? [],
        },
      });
    }),
  updateProduct: adminProcedure
    .input(z.object({
      id: z.string(), name: z.string().min(2).optional(), price: z.number().int().min(0).optional(),
      stock: z.number().int().min(0).optional(), categoryId: z.string().optional(),
      description: z.string().max(2000).optional(), image: z.string().url().nullish(),
      images: z.array(z.string().url()).max(8).optional(),
      sizes: z.array(z.string().max(40)).max(20).optional(),
      colors: z.array(z.string().max(40)).max(20).optional(),
      discount: z.number().int().min(0).max(90).optional(), featured: z.boolean().optional(), isNew: z.boolean().optional(),
    }))
    .mutation(({ ctx, input }) => {
      const { id, image, ...rest } = input;
      return ctx.db.product.update({ where: { id }, data: { ...rest, ...(image === undefined ? {} : { image }) } });
    }),
  deleteProduct: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.db.product.delete({ where: { id: input.id } })),

  // ---------- ক্যাটাগরি ম্যানেজমেন্ট ----------
  categories: adminProcedure.query(({ ctx }) =>
    ctx.db.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } })
  ),
  createCategory: adminProcedure
    .input(z.object({ name: z.string().trim().min(2, "ক্যাটাগরির নাম লিখুন").max(60) }))
    .mutation(async ({ ctx, input }) => {
      const root = slugify(input.name);
      let slug = root;
      for (let n = 2; await ctx.db.category.findUnique({ where: { slug } }); n++) slug = `${root}-${n}`;
      return ctx.db.category.create({ data: { name: input.name, slug } });
    }),
  updateCategory: adminProcedure
    .input(z.object({ id: z.string(), name: z.string().trim().min(2, "ক্যাটাগরির নাম লিখুন").max(60) }))
    .mutation(({ ctx, input }) => ctx.db.category.update({ where: { id: input.id }, data: { name: input.name } })),
  deleteCategory: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const count = await ctx.db.product.count({ where: { categoryId: input.id } });
      if (count > 0) throw new TRPCError({ code: "BAD_REQUEST", message: `এই ক্যাটাগরিতে ${count}টি পণ্য আছে — আগে সেগুলো সরান বা অন্য ক্যাটাগরিতে নিন` });
      return ctx.db.category.delete({ where: { id: input.id } });
    }),

  // ---------- ইউজার ম্যানেজমেন্ট ----------
  users: adminProcedure
    .input(z.object({ q: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      const q = input?.q?.trim();
      const adminEmails = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      const users = await ctx.db.user.findMany({
        where: q
          ? { OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q } },
            ] }
          : {},
        include: { _count: { select: { orders: true } }, orders: { select: { total: true, status: true } } },
        orderBy: { name: "asc" },
        take: 200,
      });
      return users.map((u) => {
        const envAdmin = !!u.email && adminEmails.includes(u.email.toLowerCase());
        return {
          id: u.id, name: u.name, email: u.email, image: u.image, phone: u.phone,
          address: u.address, thana: u.thana, zilla: u.zilla,
          isAdmin: envAdmin || u.isAdmin, envAdmin,
          orderCount: u._count.orders,
          spent: u.orders.filter((o) => o.status === "DELIVERED").reduce((s, o) => s + o.total, 0),
        };
      });
    }),
  setAdmin: adminProcedure
    .input(z.object({ id: z.string(), isAdmin: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.id === input.id) throw new TRPCError({ code: "BAD_REQUEST", message: "নিজের অ্যাডমিন স্ট্যাটাস নিজে বদলাতে পারবেন না" });
      const target = await ctx.db.user.findUnique({ where: { id: input.id }, select: { email: true } });
      if (!target) throw new TRPCError({ code: "NOT_FOUND", message: "ইউজার পাওয়া যায়নি" });
      const adminEmails = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (!input.isAdmin && target.email && adminEmails.includes(target.email.toLowerCase()))
        throw new TRPCError({ code: "BAD_REQUEST", message: "এই ইউজার .env-এর ADMIN_EMAILS-এ আছে — সেখান থেকেই সরাতে হবে" });
      return ctx.db.user.update({ where: { id: input.id }, data: { isAdmin: input.isAdmin } });
    }),
  deleteUser: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.id === input.id) throw new TRPCError({ code: "BAD_REQUEST", message: "নিজের অ্যাকাউন্ট মুছতে পারবেন না" });
      const target = await ctx.db.user.findUnique({ where: { id: input.id }, select: { email: true, isAdmin: true } });
      if (target?.isAdmin) throw new TRPCError({ code: "BAD_REQUEST", message: "অ্যাডমিন ইউজার মুছতে পারবেন না — আগে অ্যাডমিন থেকে সরান" });
      await ctx.db.$transaction([
        ctx.db.order.updateMany({ where: { userId: input.id }, data: { userId: null } }),
        ctx.db.user.delete({ where: { id: input.id } }),
      ]);
      return { ok: true };
    }),

  // ল্যান্ডিং পেজের ক্যারোসেল স্লাইড ও হেডিং টেক্সট ম্যানেজমেন্ট
  slides: adminProcedure.query(({ ctx }) =>
    ctx.db.slide.findMany({ orderBy: [{ sort: "asc" }, { createdAt: "asc" }] })
  ),
  createSlide: adminProcedure
    .input(z.object({
      title: z.string().min(2), subtitle: z.string().max(300).optional(), badge: z.string().max(60).optional(),
      image: z.string().url().nullish(), ctaText: z.string().max(60).optional(), ctaHref: z.string().max(300).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const last = await ctx.db.slide.findFirst({ orderBy: { sort: "desc" }, select: { sort: true } });
      return ctx.db.slide.create({
        data: {
          title: input.title, subtitle: input.subtitle ?? "", badge: input.badge ?? "", image: input.image ?? null,
          ctaText: input.ctaText || "কেনাকাটা করুন", ctaHref: input.ctaHref || "/", sort: (last?.sort ?? 0) + 1,
        },
      });
    }),
  updateSlide: adminProcedure
    .input(z.object({
      id: z.string(), title: z.string().min(2).optional(), subtitle: z.string().max(300).optional(),
      badge: z.string().max(60).optional(), image: z.string().url().nullish(), ctaText: z.string().max(60).optional(),
      ctaHref: z.string().max(300).optional(), active: z.boolean().optional(), sort: z.number().int().optional(),
    }))
    .mutation(({ ctx, input }) => {
      const { id, image, ...rest } = input;
      return ctx.db.slide.update({ where: { id }, data: { ...rest, ...(image === undefined ? {} : { image }) } });
    }),
  deleteSlide: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.db.slide.delete({ where: { id: input.id } })),
  saveSettings: adminProcedure
    .input(z.object({ entries: z.record(z.string(), z.string().max(500)) }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.$transaction(
        Object.entries(input.entries).map(([key, value]) =>
          ctx.db.setting.upsert({ where: { key }, update: { value }, create: { key, value } })
        )
      );
      return { ok: true };
    }),
});

export const appRouter = router({ product, order, storefront, admin });
export type AppRouter = typeof appRouter;
