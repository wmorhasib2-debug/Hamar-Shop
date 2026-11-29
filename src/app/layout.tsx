import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Header } from "@/components/header";
import { CartDrawer } from "@/components/cart-drawer";

const font = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans" });
export const metadata: Metadata = { title: "হামার হাট", description: "কারিগরের হাত থেকে সরাসরি আপনার ঘরে। ক্যাশ অন ডেলিভারি।" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={font.variable}>
      <body>
        <Providers>
          <Header />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
          <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
            © হামার হাট · ক্যাশ অন ডেলিভারি · ঢাকায় ৳৬০, ঢাকার বাইরে ৳১২০
          </footer>
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
