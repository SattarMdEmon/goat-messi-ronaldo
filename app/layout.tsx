import type { Metadata } from "next";
import { Geist, Geist_Mono, Oswald } from "next/font/google";
import "./globals.css";
import { DATA_AS_OF } from "@/data/config";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

// Clean sans for data, mono for figures, a condensed display face for the big
// "VS" numbers and headlines.
const sans = Geist({ variable: "--font-sans-stack", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono-stack", subsets: ["latin"] });
const display = Oswald({
  variable: "--font-display-stack",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "GOAT — Messi vs Ronaldo",
  description:
    "A data-driven, filterable head-to-head between Lionel Messi and Cristiano Ronaldo. Re-slice every stat by year or career-age. Data as of " +
    DATA_AS_OF +
    ".",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${display.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-bg text-ink">
        <a
          href="#dashboard"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-bg"
        >
          Skip to content
        </a>
        <LoadingScreen />
        {children}
      </body>
    </html>
  );
}
