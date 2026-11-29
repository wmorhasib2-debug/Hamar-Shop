export const DHAKA = "ঢাকা";

/** বাংলাদেশের ৬৪ জেলা (ঢাকায় ডেলিভারি ৳৬০, বাকি সব ৳১২০) */
export const ZILLAS = [
  "ঢাকা", "গাজীপুর", "নারায়ণগঞ্জ", "নরসিংদী", "মুন্সিগঞ্জ", "মানিকগঞ্জ", "টাঙ্গাইল", "কিশোরগঞ্জ",
  "ফরিদপুর", "গোপালগঞ্জ", "মাদারীপুর", "রাজবাড়ী", "শরীয়তপুর",
  "চট্টগ্রাম", "কক্সবাজার", "কুমিল্লা", "ব্রাহ্মণবাড়িয়া", "চাঁদপুর", "ফেনী", "লক্ষ্মীপুর", "নোয়াখালী", "বান্দরবান", "খাগড়াছড়ি", "রাঙ্গামাটি",
  "রাজশাহী", "বগুড়া", "পাবনা", "সিরাজগঞ্জ", "নাটোর", "নওগাঁ", "চাঁপাইনবাবগঞ্জ", "জয়পুরহাট",
  "রংপুর", "দিনাজপুর", "গাইবান্ধা", "কুড়িগ্রাম", "লালমনিরহাট", "নীলফামারী", "পঞ্চগড়", "ঠাকুরগাঁও",
  "খুলনা", "বাগেরহাট", "সাতক্ষীরা", "যশোর", "ঝিনাইদহ", "মাগুরা", "নড়াইল", "কুষ্টিয়া", "চুয়াডাঙ্গা", "মেহেরপুর",
  "বরিশাল", "পটুয়াখালী", "ভোলা", "পিরোজপুর", "বরগুনা", "ঝালকাঠি",
  "সিলেট", "মৌলভীবাজার", "হবিগঞ্জ", "সুনামগঞ্জ",
  "ময়মনসিংহ", "জামালপুর", "নেত্রকোণা", "শেরপুর",
] as const;

export const SHIPPING = { inside: 60, outside: 120 } as const;

export const isDhaka = (zilla: string) => zilla.trim() === DHAKA || zilla.trim().toLowerCase() === "dhaka";

/** ঢাকায় ৳৬০, বাকি জেলায় ৳১২০ */
export const shippingFor = (zilla: string) => (isDhaka(zilla) ? SHIPPING.inside : SHIPPING.outside);

export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "নতুন",
  CONFIRMED: "নিশ্চিত",
  SHIPPED: "পাঠানো হয়েছে",
  DELIVERED: "ডেলিভারি হয়েছে",
  CANCELLED: "বাতিল",
  RETURNED: "ফেরত",
};

export const STATUS_STYLE: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-900 border-amber-200",
  CONFIRMED: "bg-sky-100 text-sky-900 border-sky-200",
  SHIPPED: "bg-indigo-100 text-indigo-900 border-indigo-200",
  DELIVERED: "bg-emerald-100 text-emerald-900 border-emerald-200",
  CANCELLED: "bg-rose-100 text-rose-900 border-rose-200",
  RETURNED: "bg-slate-200 text-slate-800 border-slate-300",
};

/** বাতিল/ফেরত হলে ক্যাশ হিসাবে ধরা হয় না */
export const isClosed = (s: OrderStatus) => s === "CANCELLED" || s === "RETURNED";
