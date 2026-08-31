import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export async function GET(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "all"; // all, reported, hidden, active
  const category = searchParams.get("category") || "all";
  const search = searchParams.get("search")?.trim() || "";
  const sort = searchParams.get("sort") || "newest"; // newest, oldest, reported, score_high, score_low, ratings, relates

  const where: any = {};

  // Status filter
  if (status === "reported") {
    where.reportCount = { gt: 0 };
  } else if (status === "hidden") {
    where.hidden = true;
  } else if (status === "active") {
    where.hidden = false;
  }

  // Category filter
  if (category !== "all") {
    where.categorySlug = category;
  }

  // Search filter
  if (search) {
    where.OR = [
      { caption: { contains: search, mode: "insensitive" } },
      { nickname: { contains: search, mode: "insensitive" } },
      { twitterHandle: { contains: search, mode: "insensitive" } },
      { aiRoast: { contains: search, mode: "insensitive" } },
      { id: { equals: search } },
    ];
  }

  // Sorting
  let orderBy: any = { createdAt: "desc" };
  if (sort === "oldest") orderBy = { createdAt: "asc" };
  else if (sort === "reported") orderBy = { reportCount: "desc" };
  else if (sort === "score_high") orderBy = { aiScore: "desc" };
  else if (sort === "score_low") orderBy = { aiScore: "asc" };
  else if (sort === "ratings") orderBy = { ratings: { _count: "desc" } };
  else if (sort === "relates") orderBy = { relates: { _count: "desc" } };

  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const pageSize = Math.max(1, Math.min(100, parseInt(searchParams.get("pageSize") || "15", 10)));
  const skip = (page - 1) * pageSize;

  try {
    const [posts, filteredCount, totalCount, reportedCount, hiddenCount, totalRatings, totalRelates] =
      await Promise.all([
        prisma.post.findMany({
          where,
          include: {
            ratings: { select: { stars: true } },
            reports: { select: { id: true, reason: true, createdAt: true } },
            _count: { select: { relates: true, mehs: true, ratings: true, reports: true } },
          },
          orderBy,
          skip,
          take: pageSize,
        }),
        prisma.post.count({ where }),
        prisma.post.count(),
        prisma.post.count({ where: { reportCount: { gt: 0 } } }),
        prisma.post.count({ where: { hidden: true } }),
        prisma.rating.count(),
        prisma.relate.count(),
      ]);

    const formattedPosts = posts.map((p) => {
      const avgStars = p.ratings.length
        ? p.ratings.reduce((acc, r) => acc + r.stars, 0) / p.ratings.length
        : null;

      return {
        id: p.id,
        categorySlug: p.categorySlug,
        imageUrl: p.imageUrl,
        caption: p.caption,
        nickname: p.nickname,
        twitterHandle: p.twitterHandle,
        aiScore: p.aiScore,
        aiRoast: p.aiRoast,
        hidden: p.hidden,
        reportCount: p.reportCount,
        clicks: p.clicks,
        createdAt: p.createdAt.toISOString(),
        ratingCount: p._count.ratings,
        relateCount: p._count.relates,
        mehCount: p._count.mehs,
        avgStars,
        reports: p.reports.map((r) => ({
          id: r.id,
          reason: r.reason,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    });

    const totalPages = Math.ceil(filteredCount / pageSize) || 1;

    return NextResponse.json({
      posts: formattedPosts,
      pagination: {
        page,
        pageSize,
        totalItems: filteredCount,
        totalPages,
      },
      stats: {
        totalPosts: totalCount,
        reportedPosts: reportedCount,
        hiddenPosts: hiddenCount,
        activePosts: totalCount - hiddenCount,
        totalRatings,
        totalRelates,
      },
    });
  } catch (err: any) {
    console.error("Admin fetch posts error:", err);
    return NextResponse.json(
      { error: "Failed to fetch posts for admin" },
      { status: 500 }
    );
  }
}
