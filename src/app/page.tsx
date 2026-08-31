import Link from "next/link";
import { getEnabledCategories } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import AnimatedPostGrid from "@/components/AnimatedPostGrid";
import ActivityPills, { ActivityItem } from "@/components/ActivityPills";
import { getVisitorId } from "@/lib/visitor";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

export default async function HomePage({
  searchParams,
}: {
  searchParams?: { sort?: string; page?: string };
}) {
  const categories = getEnabledCategories();
  const visitorId = getVisitorId();
  const sort = searchParams?.sort === "new" ? "new" : "top";
  const currentPage = Math.max(1, parseInt(searchParams?.page || "1", 10));
  const skip = (currentPage - 1) * PAGE_SIZE;

  // Fetch counts, spotlight posts with pagination, and latest activity across all categories
  const [countsByCategory, totalSpotlightPosts, spotlightPosts, latestActivity] = await Promise.all([
    prisma.post.groupBy({
      by: ["categorySlug"],
      where: { hidden: false },
      _count: { id: true },
    }),
    prisma.post.count({
      where: { hidden: false },
    }),
    prisma.post.findMany({
      where: { hidden: false },
      include: {
        ratings: { select: { stars: true } },
        _count: { select: { relates: true, mehs: true } },
        relates: visitorId ? { where: { visitorId }, select: { id: true } } : false,
        mehs: visitorId ? { where: { visitorId }, select: { id: true } } : false,
      },
      orderBy: sort === "new" ? { createdAt: "desc" } : { aiScore: "desc" },
      skip,
      take: PAGE_SIZE,
    }),
    prisma.post.findMany({
      where: { hidden: false },
      select: {
        id: true,
        categorySlug: true,
        imageUrl: true,
        nickname: true,
        twitterHandle: true,
        aiScore: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const totalPages = Math.ceil(totalSpotlightPosts / PAGE_SIZE) || 1;

  const countMap = new Map(countsByCategory.map((c) => [c.categorySlug, c._count.id]));

  const activityItems: ActivityItem[] = latestActivity.map((a) => ({
    id: a.id,
    categorySlug: a.categorySlug,
    imageUrl: a.imageUrl,
    nickname: a.nickname,
    twitterHandle: a.twitterHandle,
    aiScore: a.aiScore,
    createdAt: a.createdAt.toISOString(),
  }));

  const spotlightFormatted = spotlightPosts.map((p) => {
    const avg = p.ratings.length
      ? p.ratings.reduce((sum, r) => sum + r.stars, 0) / p.ratings.length
      : null;
    return {
      id: p.id,
      imageUrl: p.imageUrl,
      caption: p.caption,
      nickname: p.nickname,
      twitterHandle: p.twitterHandle,
      aiScore: p.aiScore,
      aiRoast: p.aiRoast,
      createdAt: p.createdAt.toISOString(),
      avgStars: avg,
      ratingCount: p.ratings.length,
      relateCount: p._count.relates,
      alreadyRelated: Array.isArray(p.relates) && p.relates.length > 0,
      mehCount: p._count.mehs,
      alreadyMehed: Array.isArray(p.mehs) && p.mehs.length > 0,
    };
  });

  return (
    <div className="container-page py-4 sm:py-8 flex flex-col gap-6 sm:gap-8">
      {/* Hero Section */}
      <section className="text-center max-w-2xl mx-auto pt-1 sm:pt-2 flex flex-col items-center gap-2 sm:gap-3 px-2">
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
          Rate My <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-gold">Everything</span>
        </h1>
        <p className="text-gray-400 text-xs sm:text-base max-w-lg">
          Post your photo, get roasted by AI, get ranked by the community. No account required.
        </p>
      </section>

      {/* Category Pills */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {categories.map((c) => {
            const count = countMap.get(c.slug) || 0;
            return (
              <Link
                key={c.slug}
                href={`/c/${c.slug}`}
                className="group inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-line bg-panel/90 px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-semibold text-gray-200 hover:border-accent hover:bg-panel hover:text-white hover:shadow-sm hover:shadow-accent/20 transition active:scale-95"
              >
                <span className="text-sm sm:text-base leading-none">{c.emoji}</span>
                <span>{c.name.replace("Rate My ", "")}</span>
                <span className="rounded-full bg-line/80 px-1.5 py-0.5 text-[9px] sm:text-[10px] text-gray-400 group-hover:text-gray-200 group-hover:bg-line transition">
                  {count}
                </span>
              </Link>
            );
          })}
          <Link
            href="/new"
            className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-accent/15 border border-accent/40 px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-semibold text-accent hover:bg-accent hover:text-white transition active:scale-95"
          >
            <span>+</span>
            <span>Post New</span>
          </Link>
        </div>
      </section>

      {/* Latest Activity Pill Stream */}
      {activityItems.length > 0 && (
        <section className="pt-1">
          <ActivityPills items={activityItems} />
        </section>
      )}

      {/* See What Everyone Is Roasting Feed */}
      {spotlightFormatted.length > 0 && (
        <section className="pt-2 sm:pt-4 flex flex-col gap-4 sm:gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-line/60">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
                <span>👀 See What Everyone Is Roasting</span>
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
                Top rated photos and roasts across all active categories
              </p>
            </div>

            {/* Sort Toggle */}
            <div className="flex items-center gap-1 bg-panel border border-line p-1 rounded-xl self-start sm:self-auto text-xs">
              <Link
                href="/?sort=top"
                className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-lg font-semibold transition ${
                  sort === "top"
                    ? "bg-accent text-white shadow-sm shadow-accent/20"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                🔥 Top
              </Link>
              <Link
                href="/?sort=new"
                className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-lg font-semibold transition ${
                  sort === "new"
                    ? "bg-accent text-white shadow-sm shadow-accent/20"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                ⚡ Newest
              </Link>
            </div>
          </div>

          <AnimatedPostGrid posts={spotlightFormatted} />

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6 pb-2">
              <Link
                href={`/?sort=${sort}&page=${Math.max(1, currentPage - 1)}`}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  currentPage > 1
                    ? "bg-panel border-line text-gray-200 hover:text-white hover:border-accent active:scale-95"
                    : "bg-panel/40 border-line/40 text-gray-600 pointer-events-none"
                }`}
              >
                ← Prev
              </Link>

              <div className="flex items-center gap-1.5 px-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <Link
                    key={pageNum}
                    href={`/?sort=${sort}&page=${pageNum}`}
                    className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center transition ${
                      currentPage === pageNum
                        ? "bg-accent text-white shadow-sm shadow-accent/25"
                        : "bg-panel border border-line text-gray-400 hover:text-white hover:border-accent"
                    }`}
                  >
                    {pageNum}
                  </Link>
                ))}
              </div>

              <Link
                href={`/?sort=${sort}&page=${Math.min(totalPages, currentPage + 1)}`}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  currentPage < totalPages
                    ? "bg-panel border-line text-gray-200 hover:text-white hover:border-accent active:scale-95"
                    : "bg-panel/40 border-line/40 text-gray-600 pointer-events-none"
                }`}
              >
                Next →
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
