const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** বাংলা ডিজিট → ইংরেজি ডিজিট */
export const toEnglishDigits = (input: string) => input.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));

/** যেকোনো ইনপুট থেকে ১১ ডিজিটের BD নম্বর বের করে (৮৮০/৮৮ প্রিফিক্স, স্পেস, ড্যাশ সামলায়) */
export function normalizePhone(input: string) {
  let s = toEnglishDigits(input).replace(/\D/g, "");
  if (s.startsWith("880")) s = s.slice(3);
  else if (s.startsWith("88")) s = s.slice(2);
  if (s.startsWith("1") && s.length <= 10) s = "0" + s;
  return s.slice(0, 11);
}

const OPERATORS: Record<string, string> = {
  "013": "জিপি", "017": "জিপি",
  "014": "বাংলালিংক", "019": "বাংলালিংক",
  "015": "টেলিটক",
  "016": "এয়ারটেল",
  "018": "রবি",
};

export const operatorOf = (phone: string) => OPERATORS[normalizePhone(phone).slice(0, 3)] ?? null;

/** ঠিক থাকলে null, নাহলে বাংলা এরর মেসেজ */
export function phoneError(phone: string): string | null {
  const p = normalizePhone(phone);
  if (!p) return "মোবাইল নম্বর দিন";
  if (!p.startsWith("01")) return "নম্বর 01 দিয়ে শুরু হতে হবে";
  if (p.length < 11) return "সম্পূর্ণ ১১ ডিজিটের নম্বর দিন";
  if (!/^01[3-9]\d{8}$/.test(p)) return "সঠিক বাংলাদেশি মোবাইল নম্বর দিন";
  return null;
}

export const isValidPhone = (phone: string) => phoneError(phone) === null;

/** দেখানোর জন্য: 01712-345678 */
export function formatPhone(phone: string) {
  const p = normalizePhone(phone);
  return p.length === 11 ? `${p.slice(0, 5)}-${p.slice(5)}` : p;
}
