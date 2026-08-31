import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getEnabledCategories } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import { getVisitorId } from "@/lib/visitor";
import AnimatedPostGrid from "@/components/AnimatedPostGrid";
import AdSlot from "@/components/AdSlot";
import ActivityPills, { ActivityItem } from "@/components/ActivityPills";

export const dynamic = "force-dynamic";

const CATEGORY_PAGE_SIZE = 12;

export default async function CategoryFeedPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { sort?: string; page?: string };
}) {
  const category = getCategory(params.slug);
  if (!category || !category.enabled) notFound();

  const sort = searchParams.sort === "new" ? "new" : "top";
  const visitorId = getVisitorId();
  const currentPage = Math.max(1, parseInt(searchParams.page || "1", 10));
  const skip = (currentPage - 1) * CATEGORY_PAGE_SIZE;

  const threeDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 3);

  const [posts, liveCount, todayCount] = await Promise.all([
    prisma.post.findMany({
      where: { categorySlug: category.slug, hidden: false },
      include: {
        ratings: { select: { stars: true } },
        _count: { select: { relates: true, mehs: true } },
        relates: visitorId ? { where: { visitorId }, select: { id: true } } : false,
        mehs: visitorId ? { where: { visitorId }, select: { id: true } } : false,
      },
      orderBy: sort === "new" ? { createdAt: "desc" } : { aiScore: "desc" },
      skip,
      take: CATEGORY_PAGE_SIZE,
    }),
    prisma.post.count({ where: { categorySlug: category.slug, hidden: false } }),
    prisma.post.count({
      where: { categorySlug: category.slug, hidden: false, createdAt: { gte: threeDaysAgo } },
    }),
  ]);

  const totalPages = Math.ceil(liveCount / CATEGORY_PAGE_SIZE) || 1;

  const withScores = posts.map((p) => {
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

  const sorted = [...withScores].sort((a, b) => {
    if (sort === "new") return 0; // already newest-first from the query
    const scoreA = (a.avgStars ?? a.aiScore / 2) * Math.log(a.ratingCount + 2);
    const scoreB = (b.avgStars ?? b.aiScore / 2) * Math.log(b.ratingCount + 2);
    return scoreB - scoreA;
  });

  const allCategories = getEnabledCategories();

  const categoryActivity: ActivityItem[] = posts.slice(0, 8).map((p) => ({
    id: p.id,
    categorySlug: p.categorySlug,
    imageUrl: p.imageUrl,
    nickname: p.nickname,
    twitterHandle: p.twitterHandle,
    aiScore: p.aiScore,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <div className="container-page py-8 flex flex-col gap-6">
      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
        <Link
          href="/"
          className="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-panel border border-line text-gray-400 hover:text-white hover:border-gray-600 transition"
        >
          🔥 All
        </Link>
        {allCategories.map((c) => {
          const isActive = c.slug === category.slug;
          return (
            <Link
              key={c.slug}
              href={`/c/${c.slug}`}
              className={`shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                isActive
                  ? "bg-accent text-white shadow-sm shadow-accent/20"
                  : "bg-panel border border-line text-gray-400 hover:text-white hover:border-gray-600"
              }`}
            >
              <span>{c.emoji}</span>
              <span>{c.name.replace("Rate My ", "")}</span>
            </Link>
          );
        })}
      </div>

      {categoryActivity.length > 0 && (
        <div className="pt-1">
          <ActivityPills items={categoryActivity} />
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{category.emoji}</span>
          <div>
            <h1 className="text-2xl font-bold">{category.name}</h1>
            <p className="text-gray-400 text-sm">{category.tagline}</p>
          </div>
        </div>
        <Link
          href={`/c/${category.slug}/new`}
          className="self-start sm:self-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:brightness-110 shadow-sm shadow-accent/20 transition"
        >
          + Post Yours
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm text-gray-400">
        <span>
          <span className="text-white font-medium">{liveCount}</span> posted
        </span>
        <span>
          <span className="text-white font-medium">{todayCount}</span> in the last 3 days
        </span>
        <div className="ml-auto flex gap-2">
          <Link
            href={`/c/${category.slug}?sort=top`}
            className={`px-2 py-1 rounded ${sort === "top" ? "bg-panel text-white" : "text-gray-500"}`}
          >
            Top
          </Link>
          <Link
            href={`/c/${category.slug}?sort=new`}
            className={`px-2 py-1 rounded ${sort === "new" ? "bg-panel text-white" : "text-gray-500"}`}
          >
            New
          </Link>
        </div>
      </div>

      <AdSlot />

      {sorted.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-line p-10 text-center text-gray-400">
          Nobody's posted yet.{" "}
          <Link href={`/c/${category.slug}/new`} className="text-accent hover:underline">
            Be the first.
          </Link>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-6">
          <AnimatedPostGrid posts={sorted} />

          {/* Category Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2 pb-2">
              <Link
                href={`/c/${category.slug}?sort=${sort}&page=${Math.max(1, currentPage - 1)}`}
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
                    href={`/c/${category.slug}?sort=${sort}&page=${pageNum}`}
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
                href={`/c/${category.slug}?sort=${sort}&page=${Math.min(totalPages, currentPage + 1)}`}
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
        </div>
      )}
    </div>
  );
}
