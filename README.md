# হামার হাট (Next.js + shadcn/ui + tRPC + Supabase + NextAuth)

## চালানোর ধাপ
1. `npm install`
2. `cp .env.example .env` → মানগুলো বসান
3. `npm run db:push` (Supabase-এ টেবিল তৈরি) তারপর `npm run db:seed` (নমুনা পণ্য)
4. `npm run dev` → http://localhost:3000

## লগইন সেটআপ
- Google: console.cloud.google.com → OAuth client → Redirect URI: `{NEXTAUTH_URL}/api/auth/callback/google`
- Facebook: developers.facebook.com → App → Facebook Login → Redirect URI: `{NEXTAUTH_URL}/api/auth/callback/facebook`
- `ADMIN_EMAILS`-এ আপনার ইমেইল দিলে লগইনের পর `/admin`-এ অর্ডার ও স্টক ম্যানেজ করতে পারবেন।

## ফিচার
হোম, ক্যাটাগরি, সার্চ, পণ্যের বিবরণ, কার্ট, COD চেকআউট (ঢাকা ৳৬০ / বাইরে ৳১২০), স্টক কমানো, আমার অর্ডার, অ্যাডমিন অর্ডার/স্টক। শিপিং রেট `src/server/routers/index.ts`-এ বদলান।
