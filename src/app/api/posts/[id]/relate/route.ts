import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateVisitorId } from "@/lib/visitor";

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const visitorId = getOrCreateVisitorId();

  const existing = await prisma.relate.findUnique({
    where: { postId_visitorId: { postId: params.id, visitorId } },
  });

  if (existing) {
    await prisma.relate.delete({ where: { id: existing.id } });
    return NextResponse.json({ related: false });
  }

  await prisma.relate.create({ data: { postId: params.id, visitorId } });
  return NextResponse.json({ related: true });
}
