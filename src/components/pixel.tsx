"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { PIXEL_ID, track } from "@/lib/pixel";

// বেস স্ক্রিপ্ট সরাসরি HTML-এ বসাই, যাতে fbq দ্রুত তৈরি হয় ও পরের ইভেন্টগুলো কিউ হয়
const BASE_SNIPPET = (id: string) => `
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${id}');
fbq('track','PageView');
`;

// বেস স্ক্রিপ্ট বসায় + ক্লায়েন্ট-সাইড পেজ বদলে গেলে PageView পাঠায়
export function FacebookPixel() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (!PIXEL_ID) return;
    // প্রথম লোডে বেস স্ক্রিপ্টই PageView পাঠায়, তাই দ্বিতীয়বার পাঠাই না
    if (first.current) { first.current = false; return; }
    track("PageView");
  }, [pathname]);

  if (!PIXEL_ID) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BASE_SNIPPET(PIXEL_ID) }} />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img height="1" width="1" style={{ display: "none" }} alt=""
          src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`} />
      </noscript>
    </>
  );
}
