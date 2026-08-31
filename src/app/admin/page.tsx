import { isAdminAuthenticated } from "@/lib/adminAuth";
import { prisma } from "@/lib/prisma";
import AdminLoginForm from "./AdminLoginForm";
import AdminDashboard, { AdminPost, AdminStats } from "./AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Control Center — Ratr",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const isAuth = isAdminAuthenticated();

  if (!isAuth) {
    return <AdminLoginForm />;
  }

  // Fetch initial posts and stats server-side
  const [posts, totalCount, reportedCount, hiddenCount, totalRatings, totalRelates] =
    await Promise.all([
      prisma.post.findMany({
        include: {
          ratings: { select: { stars: true } },
          reports: { select: { id: true, reason: true, createdAt: true } },
          _count: { select: { relates: true, mehs: true, ratings: true, reports: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
      prisma.post.count(),
      prisma.post.count({ where: { reportCount: { gt: 0 } } }),
      prisma.post.count({ where: { hidden: true } }),
      prisma.rating.count(),
      prisma.relate.count(),
    ]);

  const formattedPosts: AdminPost[] = posts.map((p) => {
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

  const stats: AdminStats = {
    totalPosts: totalCount,
    reportedPosts: reportedCount,
    hiddenPosts: hiddenCount,
    activePosts: totalCount - hiddenCount,
    totalRatings,
    totalRelates,
  };

  return <AdminDashboard initialPosts={formattedPosts} initialStats={stats} />;
}
