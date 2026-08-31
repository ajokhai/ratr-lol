import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateVisitorId } from "@/lib/visitor";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const visitorId = getOrCreateVisitorId();

  const existing = await prisma.meh.findUnique({
    where: { postId_visitorId: { postId: params.id, visitorId } },
  });

  if (existing) {
    await prisma.meh.delete({ where: { id: existing.id } });
    return NextResponse.json({ mehed: false });
  }

  await prisma.meh.create({ data: { postId: params.id, visitorId } });
  return NextResponse.json({ mehed: true });
}
