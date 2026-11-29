"use client";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Login() {
  return (
    <Card className="mx-auto max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-bold">লগইন করুন</h1>
      <p className="text-sm text-muted-foreground">অর্ডার দিতে ও আপনার অর্ডার দেখতে লগইন দরকার।</p>
      <Button className="w-full" variant="outline" onClick={() => signIn("google", { callbackUrl: "/" })}>Google দিয়ে চালিয়ে যান</Button>
      <Button className="w-full" variant="outline" onClick={() => signIn("facebook", { callbackUrl: "/" })}>Facebook দিয়ে চালিয়ে যান</Button>
    </Card>
  );
}
