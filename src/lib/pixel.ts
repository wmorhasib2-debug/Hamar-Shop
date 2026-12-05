"use client";

// Meta (Facebook) Pixel — শুধু NEXT_PUBLIC_FB_PIXEL_ID সেট থাকলে কাজ করবে
export const PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID ?? "";

type FbqFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

export type PixelEvent =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase"
  | "Search"
  | "Lead"
  | "Contact";

// আইডি না থাকলে বা বেস স্ক্রিপ্ট এখনো লোড না হলেও নিরাপদে কিছুই করবে না
export function track(event: PixelEvent, data?: Record<string, unknown>) {
  if (typeof window === "undefined" || !PIXEL_ID) return;
  window.fbq?.("track", event, data);
}
