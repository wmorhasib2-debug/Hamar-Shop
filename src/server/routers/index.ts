import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure, adminProcedure } from "../trpc";

const SHIPPING = { dhaka: 60, outside: 120 } as const;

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
  create: protectedProcedure
    .input(z.object({
      name: z.string().min(2), phone: z.string().regex(/^01\d{9}$/, "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)"),
      address: z.string().min(5), area: z.enum(["dhaka", "outside"]),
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
        const shipping = SHIPPING[input.area];
        return tx.order.create({
          data: { userId: ctx.user.id, name: input.name, phone: input.phone, address: input.address, area: input.area,
                  shipping, total: subtotal + shipping, items: { create: lines } },
        });
      })
    ),
  mine: protectedProcedure.query(({ ctx }) =>
    ctx.db.order.findMany({ where: { userId: ctx.user.id }, include: { items: true }, orderBy: { createdAt: "desc" } })
  ),
});

const slugify = (s: string) =>
  s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";

const admin = router({
  orders: adminProcedure.query(({ ctx }) =>
    ctx.db.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" }, take: 100 })
  ),
  setStatus: adminProcedure
    .input(z.object({ id: z.string(), status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "CANCELLED"]) }))
    .mutation(({ ctx, input }) => ctx.db.order.update({ where: { id: input.id }, data: { status: input.status } })),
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
