import Link from "next/link";
import { getEnabledCategories } from "@/lib/categories";

export const metadata = {
  title: "How It Works | ratr.lol",
  description: "Learn how ratr.lol rates, roasts, sets posts on fire, and ranks everything on the leaderboard.",
};

export default function HowItWorksPage() {
  const categories = getEnabledCategories();

  return (
    <div className="container-page py-12 flex flex-col gap-12 max-w-4xl">
      {/* Hero */}
      <section className="text-center flex flex-col items-center gap-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/15 border border-accent/40 px-4 py-1.5 text-xs font-bold text-accent uppercase tracking-wider">
          <span>🔥 The Roast Lifecycle</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
          How <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-gold">ratr.lol</span> Works
        </h1>
        <p className="text-gray-400 text-sm sm:text-base max-w-xl">
          From upload to the flame. Here is how your photos get roasted by AI, rated by the crowd, set on fire, and cooled down into the archives.
        </p>
      </section>

      {/* 4 Stage Timeline Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Stage 1: AI Roast */}
        <div className="rounded-2xl bg-panel border border-line p-6 flex flex-col gap-3 relative overflow-hidden group hover:border-gray-600 transition">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/40 flex items-center justify-center text-xl">
              🤖
            </div>
            <div>
              <span className="text-[11px] font-bold text-accent uppercase tracking-wider">Stage 01</span>
              <h2 className="text-lg font-bold text-white">The AI Roast & Score</h2>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            When you upload a photo, our specialized category AI models scan your image and generate an unfiltered, witty roast along with an initial score from <span className="text-gold font-bold">0.0 to 10.0</span>.
          </p>
          <div className="mt-auto pt-3 border-t border-line/60 flex items-center justify-between text-xs text-gray-500">
            <span>⚡ Instant analysis</span>
            <span>No sign-up required</span>
          </div>
        </div>

        {/* Stage 2: Community Rating */}
        <div className="rounded-2xl bg-panel border border-line p-6 flex flex-col gap-3 relative overflow-hidden group hover:border-gray-600 transition">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold/20 border border-gold/40 flex items-center justify-center text-xl">
              👥
            </div>
            <div>
              <span className="text-[11px] font-bold text-gold uppercase tracking-wider">Stage 02</span>
              <h2 className="text-lg font-bold text-white">Community Votes & Relates</h2>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Visitors vote with the Apple-style stacked rating capsule. All votes are unified on the same <span className="text-white font-bold">/10 scale</span> alongside <span className="text-white font-bold">&ldquo;Same 🙌&rdquo;</span> and <span className="text-white font-bold">&ldquo;Meh 😒&rdquo;</span> counters for quick community vibe-checks.
          </p>
          <div className="mt-auto pt-3 border-t border-line/60 flex items-center justify-between text-xs text-gray-500">
            <span>⭐ 1-5 Star Voting</span>
            <span>🙌 Same & 😒 Meh</span>
          </div>
        </div>

        {/* Stage 3: Catching Fire */}
        <div className="rounded-2xl bg-gradient-to-b from-[#211410] to-[#161214] border border-amber-500/60 p-6 flex flex-col gap-3 relative overflow-hidden shadow-[0_0_25px_rgba(245,120,20,0.15)] animate-fire-glow">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-xl">
              🔥
            </div>
            <div>
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Stage 03</span>
              <h2 className="text-lg font-bold text-white">Catching Fire (&ldquo;On Fire&rdquo;)</h2>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
            Posts that achieve a score of <span className="text-gold font-bold">9.3+</span>, surge with rapid community votes, or rack up relates catch fire. They get the animated ember glow, the pulsing <span className="text-amber-300 font-bold">ON FIRE</span> badge, and top ticker priority.
          </p>
          <div className="mt-auto pt-3 border-t border-amber-500/30 flex items-center justify-between text-xs text-amber-300/80 font-medium">
            <span>🔥 Viral Ember Glow</span>
            <span>⚡ Ticker Priority</span>
          </div>
        </div>

        {/* Stage 4: Smoldering & Cooling */}
        <div className="rounded-2xl bg-panel border border-line p-6 flex flex-col gap-3 relative overflow-hidden group hover:border-gray-600 transition">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-700/30 border border-gray-600/50 flex items-center justify-center text-xl">
              💨
            </div>
            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Stage 04</span>
              <h2 className="text-lg font-bold text-white">Smoldering & Cooling Down</h2>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            As the trend wave settles and fresh submissions arrive, burning posts cool down to their sleek dark glass state. They preserve their all-time leaderboard position and can always re-ignite if votes spike again!
          </p>
          <div className="mt-auto pt-3 border-t border-line/60 flex items-center justify-between text-xs text-gray-500">
            <span>💨 Dynamic cooling</span>
            <span>🏆 Permanent rank</span>
          </div>
        </div>
      </section>

      {/* Categories & Social Section */}
      <section className="rounded-3xl bg-panel/90 border border-line p-8 flex flex-col gap-6">
        <div>
          <h2 className="text-xl font-bold text-white">Active Categories</h2>
          <p className="text-xs text-gray-400 mt-1">
            ratr.lol accepts uploads across 9 curated lifestyle and aesthetic categories:
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/c/${c.slug}`}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-ink/70 border border-line/60 hover:border-accent hover:bg-ink transition text-xs font-semibold text-gray-200"
            >
              <span className="text-lg">{c.emoji}</span>
              <span>{c.name.replace("Rate My ", "")}</span>
            </Link>
          ))}
        </div>

        <div className="pt-4 border-t border-line/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>🐦</span>
            <span>Link your Twitter/X handle on upload to get attributed on cards & downloads.</span>
          </div>

          <Link
            href="/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-white hover:bg-accent/90 transition shadow-lg shadow-accent/20"
          >
            <span>+ Submit a Roast</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
