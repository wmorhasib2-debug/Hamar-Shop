"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { track } from "@/lib/pixel";

export type CartItem = {
  id: string; slug: string; name: string; price: number; qty: number; stock: number;
  size?: string | null; color?: string | null;
};
// একই পণ্যের ভিন্ন সাইজ/রঙ আলাদা লাইন হিসেবে থাকবে
export const itemKey = (i: { id: string; size?: string | null; color?: string | null }) =>
  [i.id, i.size ?? "", i.color ?? ""].join("|");
type Ctx = {
  items: CartItem[]; add: (i: Omit<CartItem, "qty">) => void; setQty: (key: string, q: number) => void;
  clear: () => void; count: number; subtotal: number; open: boolean; setOpen: (v: boolean) => void;
};
const CartCtx = createContext<Ctx>(null!);
export const useCart = () => useContext(CartCtx);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem("cart") ?? "[]")); } catch {} }, []);
  // ড্রয়ার খোলা থাকলে পেছনের পেজ স্ক্রল হবে না
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  const save = (n: CartItem[]) => { setItems(n); localStorage.setItem("cart", JSON.stringify(n)); };
  const add: Ctx["add"] = (i) => {
    const k = itemKey(i);
    const ex = items.find((x) => itemKey(x) === k);
    save(ex
      ? items.map((x) => (itemKey(x) === k ? { ...x, qty: Math.min(x.qty + 1, x.stock) } : x))
      : [...items, { ...i, size: i.size ?? null, color: i.color ?? null, qty: 1 }]);
    track("AddToCart", {
      content_ids: [i.id], content_name: i.name, content_type: "product", value: i.price, currency: "BDT",
    });
    setOpen(true); // অনেকেই কার্ট বোঝে না, তাই পণ্য যোগ করলেই কার্ট নিজে খুলে যাবে
  };
  const setQty = (key: string, q: number) => save(q <= 0 ? items.filter((x) => itemKey(x) !== key) : items.map((x) => (itemKey(x) === key ? { ...x, qty: Math.min(q, x.stock) } : x)));
  return (
    <CartCtx.Provider value={{ items, add, setQty, clear: () => save([]), count: items.reduce((s, i) => s + i.qty, 0), subtotal: items.reduce((s, i) => s + i.qty * i.price, 0), open, setOpen }}>
      {children}
    </CartCtx.Provider>
  );
}
