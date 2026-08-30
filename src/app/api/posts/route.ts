import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { getCategory } from "@/lib/categories";
import { critiqueImage } from "@/lib/ai";
import { getOrCreateVisitorId } from "@/lib/visitor";

const MAX_POSTS_PER_VISITOR_PER_HOUR = 5;
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(req: Request) {
  const visitorId = getOrCreateVisitorId();

  const formData = await req.formData();
  const file = formData.get("file");
  const caption = String(formData.get("caption") || "").slice(0, 200);
  const nickname = String(formData.get("nickname") || "").slice(0, 40) || null;
  const rawTwitter = String(formData.get("twitterHandle") || formData.get("twitter") || "").trim();
  const twitterHandle = rawTwitter
    ? rawTwitter.replace(/^https?:\/\/(www\.)?(twitter\.com|x\.com)\//, "").replace(/^@/, "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 30) || null
    : null;
  const categorySlug = String(formData.get("categorySlug") || "");

  const category = getCategory(categorySlug);
  if (!category || !category.enabled) {
    return NextResponse.json({ error: "Unknown or disabled category." }, { status: 400 });
  }
  // Structural safety gate: categories about people, not objects, are refused
  // server-side even if someone bypasses the UI — see src/lib/categories.ts.
  if (!category.objectOnly) {
    return NextResponse.json(
      { error: "This category isn't open yet — it needs an age-gate and moderation pass first." },
      { status: 403 }
    );
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No photo uploaded." }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "Photo is too large (max 8MB)." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image." }, { status: 400 });
  }

  // Soft, deployment-wide flood guard. This is NOT a real per-visitor rate limit —
  // see README for wiring up Vercel/Upstash rate limiting keyed on `visitorId`
  // before this gets real traffic. MAX_POSTS_PER_VISITOR_PER_HOUR documents the
  // intended per-visitor limit for that follow-up work.
  const recentCount = await prisma.post.count({
    where: { categorySlug, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
  });
  if (recentCount > 200) {
    return NextResponse.json(
      { error: "This category is getting hammered right now — try again in a bit." },
      { status: 429 }
    );
  }
  void MAX_POSTS_PER_VISITOR_PER_HOUR;
  void visitorId; // reserved for the per-visitor limiter described above

  let blobUrl: string;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN || process.env.ratr_BLOB_READ_WRITE_TOKEN;
  try {
    const blob = await put(`ratr/${categorySlug}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`, file, {
      access: "public",
      ...(blobToken ? { token: blobToken } : {}),
    });
    blobUrl = blob.url;
  } catch (err: any) {
    console.error("Blob upload error details:", err);
    return NextResponse.json(
      { error: "Couldn't upload the photo. Check that BLOB_READ_WRITE_TOKEN is created in your Vercel Project Storage." },
      { status: 502 }
    );
  }

  let critique;
  try {
    critique = await critiqueImage({
      imageUrl: blobUrl,
      caption,
      categoryName: category.name,
      aiPersona: category.aiPersona,
    });
  } catch (err: any) {
    console.error("AI critique error details:", err);
    return NextResponse.json(
      { error: "Couldn't get an AI critique. Check OPENAI_API_KEY is set in your Vercel project." },
      { status: 502 }
    );
  }

  if (!critique.appropriate) {
    return NextResponse.json(
      { error: "That doesn't look like a fit for this category — try a different photo." },
      { status: 422 }
    );
  }

  const post = await prisma.post.create({
    data: {
      categorySlug,
      imageUrl: blobUrl,
      caption,
      nickname,
      twitterHandle,
      aiScore: critique.score,
      aiRoast: critique.roast,
    },
  });

  return NextResponse.json({ id: post.id });
}
