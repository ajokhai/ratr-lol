import Link from "next/link";
import { getCategory } from "@/lib/categories";

export type ActivityItem = {
  id: string;
  categorySlug: string;
  imageUrl: string;
  nickname: string | null;
  twitterHandle: string | null;
  aiScore: number;
  createdAt: string;
};

export default function ActivityPills({ items }: { items: ActivityItem[] }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-3">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="text-[11px] font-bold tracking-widest text-gray-400 uppercase">
          Latest Activity
        </span>
      </div>

      <div className="flex items-center gap-3 overflow-x-auto pb-2.5 pt-1 custom-scrollbar scroll-smooth">
        {items.map((item) => {
          const category = getCategory(item.categorySlug);
          const author = item.twitterHandle
            ? `@${item.twitterHandle}`
            : item.nickname || "Anonymous";
          const isHot = item.aiScore >= 9.3;

          return (
            <Link
              key={item.id}
              href={`/p/${item.id}`}
              className={`shrink-0 group inline-flex items-center gap-1.5 sm:gap-2.5 rounded-full pl-1 sm:pl-1.5 pr-3 sm:pr-4 py-1 sm:py-1.5 text-[11px] sm:text-xs transition shadow-sm ${
                isHot
                  ? "border border-amber-500/50 bg-amber-950/25 text-amber-100 shadow-[0_0_12px_rgba(245,120,20,0.18)] hover:border-amber-400"
                  : "border border-line/90 bg-panel/90 text-gray-300 hover:border-gray-500 hover:bg-panel hover:text-white"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt="thumb"
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover shrink-0 border ${
                  isHot ? "border-amber-400/80 ring-1 ring-amber-500/40" : "border-line/60"
                }`}
              />
              <span className="font-bold text-white group-hover:text-accent transition truncate max-w-[90px] sm:max-w-[110px]">
                {author}
              </span>
              <span className="text-gray-500">scored</span>
              <span className="font-black text-gold flex items-center gap-0.5">
                {isHot && <span>🔥</span>}
                <span>{item.aiScore.toFixed(1)}/10</span>
              </span>
              <span className="text-gray-500">in</span>
              <span className="text-gray-300 font-medium">
                {category?.emoji} {category?.name.replace("Rate My ", "") || item.categorySlug}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
