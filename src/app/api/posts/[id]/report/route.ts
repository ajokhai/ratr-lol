import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateVisitorId } from "@/lib/visitor";

const AUTO_HIDE_THRESHOLD = 4;

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const visitorId = getOrCreateVisitorId();
  const body = await req.json().catch(() => ({}) as { reason?: string });

  try {
    await prisma.report.create({
      data: { postId: params.id, visitorId, reason: (body?.reason || "").slice(0, 200) },
    });
  } catch {
    // unique constraint — this visitor already reported this post, treat as a no-op
    return NextResponse.json({ ok: true });
  }

  const reportCount = await prisma.report.count({ where: { postId: params.id } });
  await prisma.post.update({ where: { id: params.id }, data: { reportCount } });

  if (reportCount >= AUTO_HIDE_THRESHOLD) {
    await prisma.post.update({ where: { id: params.id }, data: { hidden: true } });
  }

  return NextResponse.json({ ok: true });
}
