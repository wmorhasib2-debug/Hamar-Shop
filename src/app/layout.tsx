import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AppBar } from "@/components/app-bar";
import { CartDrawer } from "@/components/cart-drawer";
import { FacebookPixel } from "@/components/pixel";

const font = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans" });
export const metadata: Metadata = { title: "হামার হাট", description: "কারিগরের হাত থেকে সরাসরি আপনার ঘরে। ক্যাশ অন ডেলিভারি।" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={font.variable}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <FacebookPixel />
          <Header />
          {/* মোবাইলে নিচের অ্যাপ বার ঢেকে দেবে না, তাই নিচে ফাঁকা জায়গা রাখা */}
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-8 md:pb-8">{children}</main>
          <Footer />
          <AppBar />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
