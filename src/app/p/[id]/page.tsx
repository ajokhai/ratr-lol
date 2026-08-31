import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCategory } from "@/lib/categories";
import { getVisitorId } from "@/lib/visitor";
import PostCard from "@/components/PostCard";
import DetailPostView from "./DetailPostView";

export const dynamic = "force-dynamic";

export default async function PostDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const visitorId = getVisitorId();
  const post = await prisma.post.findUnique({
    where: { id: params.id },
    include: {
      ratings: { select: { stars: true, visitorId: true } },
      _count: { select: { relates: true, mehs: true, ratings: true } },
      relates: visitorId ? { where: { visitorId }, select: { id: true } } : false,
      mehs: visitorId ? { where: { visitorId }, select: { id: true } } : false,
    },
  });

  if (!post || post.hidden) {
    notFound();
  }

  const category = getCategory(post.categorySlug);

  // Fetch more roasts from the same category
  const morePosts = await prisma.post.findMany({
    where: {
      categorySlug: post.categorySlug,
      hidden: false,
      id: { not: post.id },
    },
    include: {
      ratings: { select: { stars: true } },
      _count: { select: { relates: true, mehs: true } },
      relates: visitorId ? { where: { visitorId }, select: { id: true } } : false,
      mehs: visitorId ? { where: { visitorId }, select: { id: true } } : false,
    },
    orderBy: { aiScore: "desc" },
    take: 3,
  });

  const avg = post.ratings.length
    ? post.ratings.reduce((sum, r) => sum + r.stars, 0) / post.ratings.length
    : null;

  const myRating = visitorId
    ? post.ratings.find((r) => r.visitorId === visitorId)?.stars ?? null
    : null;

  const postData = {
    id: post.id,
    categorySlug: post.categorySlug,
    imageUrl: post.imageUrl,
    caption: post.caption,
    nickname: post.nickname,
    twitterHandle: post.twitterHandle,
    aiScore: post.aiScore,
    aiRoast: post.aiRoast,
    createdAt: post.createdAt.toISOString(),
    avgStars: avg,
    ratingCount: post.ratings.length,
    relateCount: post._count.relates,
    alreadyRelated: Array.isArray(post.relates) && post.relates.length > 0,
    mehCount: post._count.mehs,
    alreadyMehed: Array.isArray(post.mehs) && post.mehs.length > 0,
    myRating,
  };

  const moreFormatted = morePosts.map((p) => {
    const pAvg = p.ratings.length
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
      avgStars: pAvg,
      ratingCount: p.ratings.length,
      relateCount: p._count.relates,
      alreadyRelated: Array.isArray(p.relates) && p.relates.length > 0,
      mehCount: p._count.mehs,
      alreadyMehed: Array.isArray(p.mehs) && p.mehs.length > 0,
    };
  });

  return (
    <div className="container-page py-8 flex flex-col gap-10">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href={category ? `/c/${category.slug}` : "/"}
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition"
        >
          <span>←</span>
          <span>Back to {category ? `${category.emoji} ${category.name.replace("Rate My ", "")}` : "Feed"}</span>
        </Link>

        <Link
          href="/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 border border-accent/40 px-3.5 py-1.5 text-xs font-semibold text-accent hover:bg-accent hover:text-white transition"
        >
          <span>+ Post Yours</span>
        </Link>
      </div>

      {/* Main Detailed Roast View */}
      <DetailPostView post={postData} />

      {/* More From Category */}
      {moreFormatted.length > 0 && (
        <section className="flex flex-col gap-4 pt-6 border-t border-line/60">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>{category?.emoji}</span>
              <span>More {category?.name.replace("Rate My ", "")} Roasts</span>
            </h3>
            <Link
              href={`/c/${post.categorySlug}`}
              className="text-xs font-semibold text-accent hover:underline"
            >
              View all →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {moreFormatted.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
