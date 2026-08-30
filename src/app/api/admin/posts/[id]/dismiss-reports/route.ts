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
    await prisma.$transaction([
      prisma.report.deleteMany({ where: { postId: id } }),
      prisma.post.update({
        where: { id },
        data: { reportCount: 0 },
      }),
    ]);

    return NextResponse.json({ success: true, postId: id });
  } catch (err: any) {
    console.error("Admin dismiss reports error:", err);
    return NextResponse.json(
      { error: "Failed to dismiss reports" },
      { status: 500 }
    );
  }
}
