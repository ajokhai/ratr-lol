import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ratr — Rate My Everything",
  description:
    "Post your setup, dash, meal, room, coffee, fridge, pet spot, and more. AI roasts it, the community rates it, the leaderboard ranks it.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};

const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased">
        {ADSENSE_CLIENT_ID ? (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}
        <header className="border-b border-line/80 bg-ink/95 backdrop-blur sticky top-0 z-40">
          <div className="container-page flex items-center justify-between py-2.5 sm:py-3.5">
            <div className="flex items-center gap-4 sm:gap-6">
              <a href="/" className="font-extrabold text-lg sm:text-xl tracking-tight flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl">🔥</span>
                <span><span className="text-accent">Rat</span>r</span>
              </a>
              <nav className="hidden md:flex items-center gap-4 text-xs font-medium text-gray-400">
                <a href="/c/dash" className="hover:text-white transition flex items-center gap-1">🚗 Dash</a>
                <a href="/c/setup" className="hover:text-white transition flex items-center gap-1">🖥️ Setup</a>
                <a href="/c/meal" className="hover:text-white transition flex items-center gap-1">🍽️ Meal</a>
                <a href="/c/coffee" className="hover:text-white transition flex items-center gap-1">☕ Coffee</a>
                <a href="/c/fridge" className="hover:text-white transition flex items-center gap-1">🧊 Fridge</a>
                <a href="/c/room" className="hover:text-white transition flex items-center gap-1">🛏️ Room</a>
                <a href="/c/plant" className="hover:text-white transition flex items-center gap-1">🪴 Plant</a>
              </nav>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <a
                href="/how-it-works"
                className="text-[11px] sm:text-xs font-semibold text-gray-300 hover:text-white px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border border-line hover:border-accent transition flex items-center gap-1"
              >
                <span>🔥</span>
                <span className="hidden xs:inline">How It Works</span>
                <span className="xs:hidden">Guide</span>
              </a>
              <a
                href="/new"
                className="rounded-lg bg-accent px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-white hover:brightness-110 shadow-sm shadow-accent/20 transition"
              >
                + Post Yours
              </a>
            </div>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line/80 mt-16">
          <div className="container-page py-8 text-sm text-gray-500 flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <span className="font-semibold text-gray-300">Ratr</span> — Rate My Everything. Free, community-driven, AI-roasted.
            </div>
            <div className="flex items-center gap-4 text-xs">
              <a href="/how-it-works" className="hover:text-accent transition font-medium">How It Works</a>
              <a href="/" className="hover:text-gray-400">All Categories</a>
              <a href="/c/setup" className="hover:text-gray-400">Setup</a>
              <a href="/c/meal" className="hover:text-gray-400">Meal</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
