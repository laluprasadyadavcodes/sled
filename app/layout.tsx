import type { Metadata } from "next";
import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import Script from "next/script";
import { ThemeScript } from "@/components/theme-toggle";
import { SLED_CAMPAIGN_ID } from "@/lib/self-tracking";
import "./globals.css";

const grotesk = Schibsted_Grotesk({ variable: "--font-grotesk", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"], preload: false });

export const metadata: Metadata = {
  title: "Sled: which post brought them?",
  description:
    "One link for each post. When someone signs up, you know the exact post they came from.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script sets data-theme before React starts.
    <html lang="en" className={`${grotesk.variable} ${mono.variable} antialiased`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
      {/* Sled tracks its own signups. Same origin as the API, so it also works in local dev. */}
      <Script src="/sled.js" data-campaign={SLED_CAMPAIGN_ID} />
    </html>
  );
}
