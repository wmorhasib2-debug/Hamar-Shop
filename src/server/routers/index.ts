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
      items: z.array(z.object({ productId: z.string(), qty: z.number().int().min(1).max(20) })).min(1),
    }))
    .mutation(({ ctx, input }) =>
      ctx.db.$transaction(async (tx) => {
        const products = await tx.product.findMany({ where: { id: { in: input.items.map((i) => i.productId) } } });
        let subtotal = 0;
        const lines = input.items.map((i) => {
          const p = products.find((x) => x.id === i.productId);
          if (!p) throw new TRPCError({ code: "NOT_FOUND", message: "পণ্য পাওয়া যায়নি" });
          subtotal += p.price * i.qty;
          return { productId: p.id, name: p.name, price: p.price, qty: i.qty };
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
    }))
    .mutation(async ({ ctx, input }) => {
      const root = slugify(input.name);
      let slug = root;
      for (let n = 2; await ctx.db.product.findUnique({ where: { slug } }); n++) slug = `${root}-${n}`;
      return ctx.db.product.create({
        data: { ...input, slug, description: input.description ?? "", image: input.image ?? null },
      });
    }),
  updateProduct: adminProcedure
    .input(z.object({
      id: z.string(), name: z.string().min(2).optional(), price: z.number().int().min(0).optional(),
      stock: z.number().int().min(0).optional(), categoryId: z.string().optional(),
      description: z.string().max(2000).optional(), image: z.string().url().nullish(),
    }))
    .mutation(({ ctx, input }) => {
      const { id, image, ...rest } = input;
      return ctx.db.product.update({ where: { id }, data: { ...rest, ...(image === undefined ? {} : { image }) } });
    }),
  deleteProduct: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => ctx.db.product.delete({ where: { id: input.id } })),
});

export const appRouter = router({ product, order, admin });
export type AppRouter = typeof appRouter;
