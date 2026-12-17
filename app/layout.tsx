import type { Metadata } from "next";
import { Rethink_Sans } from "next/font/google";
import Script from "next/script";
import { SLED_CAMPAIGN_ID } from "@/lib/self-tracking";
import "./globals.css";

const rethink = Rethink_Sans({
  variable: "--font-rethink",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sled: see which post brought your signups",
  description:
    "One link for each post. Sled counts visits and signups for each place you share your project.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${rethink.variable} antialiased`}>
      <body className="min-h-dvh bg-sky font-sans text-ink">{children}</body>
      {/* Sled tracks its own signups. Same origin as the API, so it also works in local dev. */}
      <Script src="/sled.js" data-campaign={SLED_CAMPAIGN_ID} />
    </html>
  );
}
