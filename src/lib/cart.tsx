"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type CartItem = { id: string; slug: string; name: string; price: number; qty: number; stock: number };
type Ctx = {
  items: CartItem[]; add: (i: Omit<CartItem, "qty">) => void; setQty: (id: string, q: number) => void;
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
    const ex = items.find((x) => x.id === i.id);
    save(ex ? items.map((x) => (x.id === i.id ? { ...x, qty: Math.min(x.qty + 1, i.stock) } : x)) : [...items, { id: i.id, slug: i.slug, name: i.name, price: i.price, stock: i.stock, qty: 1 }]);
    setOpen(true); // অনেকেই কার্ট বোঝে না, তাই পণ্য যোগ করলেই কার্ট নিজে খুলে যাবে
  };
  const setQty = (id: string, q: number) => save(q <= 0 ? items.filter((x) => x.id !== id) : items.map((x) => (x.id === id ? { ...x, qty: Math.min(q, x.stock) } : x)));
  return (
    <CartCtx.Provider value={{ items, add, setQty, clear: () => save([]), count: items.reduce((s, i) => s + i.qty, 0), subtotal: items.reduce((s, i) => s + i.qty * i.price, 0), open, setOpen }}>
      {children}
    </CartCtx.Provider>
  );
}
