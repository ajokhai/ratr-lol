"use client";

import { useRef, useState } from "react";
import Link from "next/link";

export type PostCardData = {
  id: string;
  imageUrl: string;
  caption: string;
  nickname: string | null;
  twitterHandle?: string | null;
  aiScore: number;
  aiRoast: string;
  createdAt: string;
  avgStars: number | null;
  ratingCount: number;
  relateCount: number;
  alreadyRelated: boolean;
  mehCount?: number;
  alreadyMehed?: boolean;
};

export default function PostCard({ post }: { post: PostCardData }) {
  const [avgStars, setAvgStars] = useState(post.avgStars);
  const [ratingCount, setRatingCount] = useState(post.ratingCount);
  const [myRating, setMyRating] = useState<number | null>(null);
  const [relateCount, setRelateCount] = useState(post.relateCount);
  const [related, setRelated] = useState(post.alreadyRelated);
  const [mehCount, setMehCount] = useState(post.mehCount ?? 0);
  const [mehed, setMehed] = useState(post.alreadyMehed ?? false);
  const [reported, setReported] = useState(false);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  async function rate(stars: number) {
    if (busy || myRating) return;
    setBusy(true);
    setMyRating(stars);
    try {
      const res = await fetch(`/api/posts/${post.id}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stars }),
      });
      const data = await res.json();
      if (res.ok) {
        setAvgStars(data.avgStars);
        setRatingCount(data.ratingCount);
      }
    } finally {
      setBusy(false);
    }
  }

  async function toggleRelate() {
    if (busy) return;
    setBusy(true);
    const next = !related;
    setRelated(next);
    setRelateCount((c) => c + (next ? 1 : -1));
    try {
      await fetch(`/api/posts/${post.id}/relate`, { method: "POST" });
    } finally {
      setBusy(false);
    }
  }

  async function toggleMeh() {
    if (busy) return;
    setBusy(true);
    const next = !mehed;
    setMehed(next);
    setMehCount((c) => c + (next ? 1 : -1));
    try {
      await fetch(`/api/posts/${post.id}/meh`, { method: "POST" });
    } finally {
      setBusy(false);
    }
  }

  async function report() {
    if (reported) return;
    setReported(true);
    fetch(`/api/posts/${post.id}/report`, { method: "POST" }).catch(() => {});
  }

  async function saveAsImage() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const W = 800;
      const imgH = Math.round((img.height / img.width) * W);
      canvas.width = W;
      canvas.height = imgH + 160;

      ctx.fillStyle = "#0b0d10";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, W, imgH);

      ctx.fillStyle = "#f0b429";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(`${post.aiScore.toFixed(1)}/10`, 24, imgH + 44);

      ctx.fillStyle = "#eef0f2";
      ctx.font = "18px sans-serif";
      wrapText(ctx, post.aiRoast, 24, imgH + 78, W - 48, 24);

      ctx.fillStyle = "#6b7280";
      ctx.font = "14px sans-serif";
      const attribution = post.twitterHandle
        ? `@${post.twitterHandle} • ratr.lol`
        : post.nickname
        ? `${post.nickname} • ratr.lol`
        : "ratr.lol";
      ctx.fillText(attribution, 24, canvas.height - 16);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ratr-${post.id}.png`;
        a.click();
        URL.revokeObjectURL(url);
      });
    };
    img.src = post.imageUrl;
  }

  // Calibrated so approx 2-3 top posts are ON FIRE
  const isOnFire =
    post.aiScore >= 9.3 ||
    post.relateCount >= 4 ||
    (post.ratingCount >= 4 && (post.avgStars ?? 0) >= 4.6);

  // Unify community score to the standard 10-point scale (stars * 2) so it matches AI score
  const communityScore10 = avgStars ? (avgStars * 2).toFixed(1) : null;

  return (
    <div
      className={`group rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ${
        isOnFire
          ? "border border-amber-500/60 bg-[#141215] animate-fire-glow hover:border-amber-400"
          : "border border-line/80 bg-[#12151a] hover:border-gray-600/70 hover:shadow-xl hover:shadow-black/60"
      }`}
    >
      {/* Image Container with Floating Badges */}
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-black/40">
        <Link href={`/p/${post.id}`} className="block w-full h-full cursor-pointer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.imageUrl}
            alt={post.caption || "Post image"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute inset-0 bg-gradient-to-t from-[#12151a] via-transparent to-black/30 pointer-events-none" />

        {/* Floating Top Left: AI Score Pill */}
        <div
          className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex items-center gap-1 sm:gap-1.5 rounded-full backdrop-blur-md px-2.5 sm:px-3 py-0.5 sm:py-1 shadow-lg shadow-black/40 ${
            isOnFire
              ? "bg-amber-950/85 border border-amber-500/50 text-amber-200"
              : "bg-ink/85 border border-white/10"
          }`}
        >
          <span className="text-[10px] sm:text-xs">{isOnFire ? "🔥" : "⚡"}</span>
          <span className="text-[9px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-wider">AI</span>
          <span className="text-gold font-black text-xs sm:text-sm tracking-tight">{post.aiScore.toFixed(1)}</span>
        </div>

        {/* Floating Bottom Left: ON FIRE Flame Badge */}
        {isOnFire && (
          <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 flex items-center gap-1 rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 animate-fire-badge text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 sm:px-2.5 py-0.5 shadow-lg shadow-orange-600/40 pointer-events-none">
            <span className="inline-block animate-bounce">🔥</span>
            <span>ON FIRE</span>
          </div>
        )}

        {/* Floating Top Right: Author & Twitter Badge */}
        {(post.twitterHandle || post.nickname) && (
          <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 flex items-center gap-1 sm:gap-1.5 rounded-full bg-ink/85 backdrop-blur-md border border-white/10 px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-lg shadow-black/40 text-xs">
            {post.twitterHandle ? (
              <a
                href={`https://x.com/${post.twitterHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 sm:gap-1.5 text-gray-200 hover:text-white transition font-medium text-[10px] sm:text-[11px]"
              >
                <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current text-gray-300" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>@{post.twitterHandle}</span>
              </a>
            ) : (
              <span className="text-gray-300 font-medium text-[10px] sm:text-[11px]">
                {post.nickname}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-4 flex flex-col gap-2.5 sm:gap-3 flex-1">
        {/* Top Roast Container */}
        <Link
          href={`/p/${post.id}`}
          className="rounded-xl bg-ink/70 border border-line/60 p-2.5 sm:p-3.5 flex flex-col gap-1 sm:gap-1.5 relative shadow-inner hover:border-gray-500 hover:bg-ink/90 transition group/roast cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold text-accent tracking-wider uppercase">
            <span>🔥 Top Roast</span>
          </div>
          <p className="text-xs sm:text-[13px] text-gray-200 font-medium leading-relaxed italic group-hover/roast:text-white transition">
            &ldquo;{post.aiRoast}&rdquo;
          </p>
        </Link>

        {/* Caption */}
        {post.caption && (
          <p className="text-[11px] sm:text-xs text-gray-400 line-clamp-2 px-0.5 leading-relaxed">
            {post.caption}
          </p>
        )}

        {/* Footer Actions */}
        <div className="mt-auto pt-3 flex flex-col gap-2 border-t border-line/60">
          {/* Row 1: Community Rating + Utility Actions */}
          <div className="flex items-center justify-between gap-2">
            {/* Apple-style Stacked Rating Capsule */}
            <div className="flex items-center gap-2 rounded-xl bg-ink/90 border border-line/80 px-2.5 py-1 shadow-sm">
              <div className="flex flex-col items-center pr-2 border-r border-line/70">
                <span className="text-xs sm:text-sm font-black text-gold tracking-tight leading-none">
                  {communityScore10 ?? "—"}
                </span>
                <span className="text-[7px] font-bold text-gray-500 uppercase tracking-tighter">
                  /10
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => rate(n)}
                      disabled={busy || myRating !== null}
                      title={`Rate ${n * 2}/10 (${n} stars)`}
                      className={`text-xs leading-none transition-transform hover:scale-125 active:scale-95 disabled:hover:scale-100 ${
                        (myRating ?? Math.round(avgStars ?? 0)) >= n
                          ? "text-gold drop-shadow-[0_0_5px_rgba(240,180,41,0.6)]"
                          : "text-gray-600 hover:text-gold/60"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <span className="text-[8px] font-semibold text-gray-500 uppercase tracking-wide leading-none">
                  {ratingCount} {ratingCount === 1 ? "vote" : "votes"}
                </span>
              </div>
            </div>

            {/* Utility Actions (Save Card Image + Report) */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={saveAsImage}
                title="Save score card image"
                className="p-1.5 rounded-xl border border-line/70 bg-ink/80 text-gray-400 hover:text-white hover:border-gray-500 active:scale-95 transition text-xs"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>

              <button
                onClick={report}
                disabled={reported}
                title={reported ? "Reported" : "Report post"}
                className={`p-1.5 rounded-xl border transition text-xs active:scale-95 ${
                  reported
                    ? "border-red-500/40 bg-red-500/15 text-red-400"
                    : "border-line/70 bg-ink/80 text-gray-500 hover:text-red-400 hover:border-red-500/40"
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                </svg>
              </button>
            </div>
          </div>

          {/* Row 2: Vibe Check Reactions Grid (Same & Meh) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={toggleRelate}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-1.5 px-2 text-[11px] font-semibold transition active:scale-95 ${
                related
                  ? "border-accent/70 bg-accent/20 text-accent shadow-sm shadow-accent/25"
                  : "border-line/80 bg-ink/90 text-gray-400 hover:text-white hover:border-gray-500"
              }`}
              title="Signal you relate to this"
            >
              <span>{related ? "✓" : "🙌"}</span>
              <span>same</span>
              <span className="text-[10px] opacity-75 font-mono">({relateCount})</span>
            </button>

            <button
              onClick={toggleMeh}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-1.5 px-2 text-[11px] font-semibold transition active:scale-95 ${
                mehed
                  ? "border-purple-500/70 bg-purple-500/20 text-purple-300 shadow-sm shadow-purple-500/25"
                  : "border-line/80 bg-ink/90 text-gray-400 hover:text-white hover:border-gray-500"
              }`}
              title="React with meh"
            >
              <span>{mehed ? "✓" : "😒"}</span>
              <span>meh</span>
              <span className="text-[10px] opacity-75 font-mono">({mehCount})</span>
            </button>
          </div>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (const word of words) {
    const test = line + word + " ";
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = word + " ";
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, curY);
}
