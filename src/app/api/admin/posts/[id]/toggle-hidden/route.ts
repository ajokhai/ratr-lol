import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    const post = await prisma.post.findUnique({
      where: { id },
      select: { hidden: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const updated = await prisma.post.update({
      where: { id },
      data: { hidden: !post.hidden },
    });

    return NextResponse.json({ success: true, hidden: updated.hidden });
  } catch (err: any) {
    console.error("Admin toggle hidden error:", err);
    return NextResponse.json(
      { error: "Failed to toggle post visibility" },
      { status: 500 }
    );
  }
}
