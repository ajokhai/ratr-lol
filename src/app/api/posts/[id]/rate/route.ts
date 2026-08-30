import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateVisitorId } from "@/lib/visitor";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const visitorId = getOrCreateVisitorId();
  const body = await req.json().catch(() => null);
  const stars = Number(body?.stars);

  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return NextResponse.json({ error: "stars must be an integer 1-5." }, { status: 400 });
  }

  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post || post.hidden) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  await prisma.rating.upsert({
    where: { postId_visitorId: { postId: params.id, visitorId } },
    update: {}, // one rating per visitor, no changing your mind — keeps it simple & harder to game
    create: { postId: params.id, visitorId, stars },
  });

  const ratings = await prisma.rating.findMany({ where: { postId: params.id }, select: { stars: true } });
  const avgStars = ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length;

  return NextResponse.json({ avgStars, ratingCount: ratings.length });
}
