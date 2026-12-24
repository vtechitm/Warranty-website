import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Newsreader } from "next/font/google";
import "./globals.css";

// Fetched once at build time and served from this site as small WOFF2 subsets; visitors never contact Google.
// (PDF certificates still embed the TTF files in assets/fonts.)
const vietnam = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700"], variable: "--font-vietnam", display: "swap" });

// Display serif for public brand pages (OFL, full Vietnamese coverage).
const newsreader = Newsreader({ subsets: ["vietnamese", "latin"], axes: ["opsz"], variable: "--font-newsreader", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Vtech – Truy xuất nguồn gốc", template: "%s · Vtech – Truy xuất nguồn gốc" },
  description: "Nền tảng truy xuất nguồn gốc xuất xứ phôi răng sứ chính hãng — Vtech Dental Supply",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b1f3a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${vietnam.variable} ${newsreader.variable}`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
