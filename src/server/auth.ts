import { PrismaAdapter } from "@next-auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import { db } from "./db";

const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID!, clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    // প্রতিবার সেশনে DB থেকে অ্যাডমিন স্ট্যাটাস পড়ি — তাই অ্যাডমিন বানানো/সরানো সাথে সাথেই কাজ করে
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      const id = (token.id as string | undefined) ?? user?.id;
      if (id) {
        const u = await db.user.findUnique({ where: { id }, select: { email: true, isAdmin: true } });
        token.isAdmin = !!u?.isAdmin || admins.includes((u?.email ?? "").toLowerCase());
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.isAdmin = !!token.isAdmin;
      return session;
    },
  },
};
