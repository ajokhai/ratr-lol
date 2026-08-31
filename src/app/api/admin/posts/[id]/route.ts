import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    const body = await req.json();
    const {
      caption,
      nickname,
      twitterHandle,
      aiScore,
      aiRoast,
      categorySlug,
      hidden,
    } = body;

    const data: any = {};
    if (typeof caption === "string") data.caption = caption.trim();
    if (nickname !== undefined) data.nickname = nickname ? nickname.trim() : null;
    if (twitterHandle !== undefined) data.twitterHandle = twitterHandle ? twitterHandle.trim().replace(/^@/, "") : null;
    if (typeof aiScore === "number") data.aiScore = aiScore;
    if (typeof aiRoast === "string") data.aiRoast = aiRoast.trim();
    if (typeof categorySlug === "string") data.categorySlug = categorySlug.trim();
    if (typeof hidden === "boolean") data.hidden = hidden;

    const updated = await prisma.post.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, post: updated });
  } catch (err: any) {
    console.error("Admin update post error:", err);
    return NextResponse.json(
      { error: "Failed to update post" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    // Delete in a transaction: reports, ratings, relates, mehs, then post
    await prisma.$transaction([
      prisma.report.deleteMany({ where: { postId: id } }),
      prisma.rating.deleteMany({ where: { postId: id } }),
      prisma.relate.deleteMany({ where: { postId: id } }),
      prisma.meh.deleteMany({ where: { postId: id } }),
      prisma.post.delete({ where: { id } }),
    ]);

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err: any) {
    console.error("Admin delete post error:", err);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
