"use client";

import { useState, useRef } from "react";
import { getCategory } from "@/lib/categories";

export interface DetailPostData {
  id: string;
  categorySlug: string;
  imageUrl: string;
  caption: string;
  nickname: string | null;
  twitterHandle: string | null;
  aiScore: number;
  aiRoast: string;
  createdAt: string;
  avgStars: number | null;
  ratingCount: number;
  relateCount: number;
  alreadyRelated: boolean;
  mehCount?: number;
  alreadyMehed?: boolean;
  myRating: number | null;
}

export default function DetailPostView({ post }: { post: DetailPostData }) {
  const [avgStars, setAvgStars] = useState<number | null>(post.avgStars);
  const [ratingCount, setRatingCount] = useState(post.ratingCount);
  const [myRating, setMyRating] = useState<number | null>(post.myRating);
  const [relateCount, setRelateCount] = useState(post.relateCount);
  const [related, setRelated] = useState(post.alreadyRelated);
  const [mehCount, setMehCount] = useState(post.mehCount ?? 0);
  const [mehed, setMehed] = useState(post.alreadyMehed ?? false);
  const [reported, setReported] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const category = getCategory(post.categorySlug);
  const isOnFire =
    post.aiScore >= 9.3 ||
    relateCount >= 4 ||
    (ratingCount >= 4 && (avgStars ?? 0) >= 4.6);

  const communityScore10 = avgStars ? (avgStars * 2).toFixed(1) : null;

  async function rate(stars: number) {
    if (busy || myRating !== null) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stars }),
      });
      if (res.ok) {
        const data = await res.json();
        setAvgStars(data.avgStars);
        setRatingCount(data.ratingCount);
        setMyRating(stars);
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

  function copyLink() {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function shareTwitter() {
    if (typeof window === "undefined") return;
    const text = encodeURIComponent(
      `" ${post.aiRoast} "\n\nRated ${post.aiScore.toFixed(1)}/10 on ratr.lol\n`
    );
    const url = encodeURIComponent(window.location.href);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      "_blank"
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
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, x, curY);
        line = words[n] + " ";
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, curY);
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

  return (
    <div
      className={`rounded-3xl overflow-hidden bg-[#12151a] border transition-all ${
        isOnFire
          ? "border-amber-500/60 shadow-[0_0_30px_rgba(245,120,20,0.2)] animate-fire-glow"
          : "border-line/80 shadow-2xl"
      }`}
    >
      <canvas ref={canvasRef} className="hidden" />

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left / Top: High-Res Image with Badges */}
        <div className="lg:col-span-7 relative bg-black flex items-center justify-center min-h-[360px] lg:min-h-[540px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.imageUrl}
            alt={post.caption || "Roast photo"}
            className="w-full h-full max-h-[640px] object-contain"
          />

          {/* Floating Top Left: AI Score Pill */}
          <div
            className={`absolute top-4 left-4 flex items-center gap-1.5 rounded-full backdrop-blur-md px-3.5 py-1.5 shadow-xl ${
              isOnFire
                ? "bg-amber-950/90 border border-amber-500/50 text-amber-200"
                : "bg-ink/90 border border-white/10"
            }`}
          >
            <span className="text-sm">{isOnFire ? "🔥" : "⚡"}</span>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">AI Score</span>
            <span className="text-gold font-black text-base tracking-tight">{post.aiScore.toFixed(1)}</span>
            <span className="text-gray-400 text-xs font-semibold">/10</span>
          </div>

          {/* Floating Bottom Left: ON FIRE Badge */}
          {isOnFire && (
            <div className="absolute bottom-4 left-4 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 animate-fire-badge text-white text-xs font-black uppercase tracking-wider px-3.5 py-1 shadow-lg shadow-orange-600/40">
              <span className="animate-bounce">🔥</span>
              <span>ON FIRE</span>
            </div>
          )}
        </div>

        {/* Right: Roast Details, Community Voting, & Actions */}
        <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-line/60 bg-[#14171d]">
          <div className="flex flex-col gap-6">
            {/* Author & Category Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-gold flex items-center justify-center text-sm font-bold text-white shadow-md">
                  {post.nickname?.[0]?.toUpperCase() || "@"}
                </div>
                <div>
                  {post.twitterHandle ? (
                    <a
                      href={`https://x.com/${post.twitterHandle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-sm text-white hover:text-accent transition"
                    >
                      <svg className="w-3.5 h-3.5 fill-current text-gray-400" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                      <span>@{post.twitterHandle}</span>
                    </a>
                  ) : (
                    <span className="font-bold text-sm text-white">
                      {post.nickname || "Anonymous"}
                    </span>
                  )}
                  <p className="text-[11px] text-gray-400">
                    Posted in {category?.emoji} {category?.name.replace("Rate My ", "")}
                  </p>
                </div>
              </div>

              <span className="text-[11px] text-gray-500 font-medium">
                {new Date(post.createdAt).toLocaleDateString()}
              </span>
            </div>

            {/* Top Roast Box */}
            <div className="rounded-2xl bg-ink/90 border border-line/80 p-5 flex flex-col gap-2 relative shadow-inner">
              <div className="flex items-center gap-2 text-xs font-black text-accent tracking-wider uppercase">
                <span>🔥 Top Roast</span>
              </div>
              <p className="text-base sm:text-lg text-gray-100 font-medium leading-relaxed italic">
                &ldquo;{post.aiRoast}&rdquo;
              </p>
            </div>

            {/* Caption */}
            {post.caption && (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Caption</span>
                <p className="text-sm text-gray-300 leading-relaxed">{post.caption}</p>
              </div>
            )}

            {/* Community Rating & Relate Widget */}
            <div className="rounded-2xl bg-panel border border-line/70 p-4 flex flex-col gap-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Community Rating</span>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <span className="text-xl font-black text-gold tracking-tight leading-none">
                      {communityScore10 ?? "—"}
                    </span>
                    <span className="text-[9px] font-bold text-gray-500 uppercase tracking-tighter">
                      /10
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          onClick={() => rate(n)}
                          disabled={busy || myRating !== null}
                          title={`Rate ${n * 2}/10 (${n} stars)`}
                          className={`text-lg leading-none transition-transform hover:scale-125 active:scale-95 disabled:hover:scale-100 ${
                            (myRating ?? Math.round(avgStars ?? 0)) >= n
                              ? "text-gold drop-shadow-[0_0_6px_rgba(240,180,41,0.5)]"
                              : "text-gray-600 hover:text-gold/60"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                    <span className="text-[10px] font-medium text-gray-400">
                      {ratingCount} {ratingCount === 1 ? "community vote" : "community votes"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                  {/* Relate Pill */}
                  <button
                    onClick={toggleRelate}
                    disabled={busy}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      related
                        ? "bg-accent text-white shadow-md shadow-accent/30"
                        : "bg-ink border border-line text-gray-300 hover:border-gray-500 hover:text-white"
                    }`}
                  >
                    <span>🤝</span>
                    <span>Same ({relateCount})</span>
                  </button>

                  {/* Meh Pill */}
                  <button
                    onClick={toggleMeh}
                    disabled={busy}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      mehed
                        ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                        : "bg-ink border border-line text-gray-300 hover:border-gray-500 hover:text-white"
                    }`}
                  >
                    <span>😒</span>
                    <span>Meh ({mehCount})</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Social Share & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-line/60">
            <div className="flex flex-wrap items-center gap-2">
              {/* Share on X */}
              <button
                onClick={shareTwitter}
                className="inline-flex items-center gap-1.5 rounded-xl bg-ink border border-line px-3 py-2 text-xs font-semibold text-gray-200 hover:bg-black hover:text-white hover:border-gray-500 transition active:scale-95"
              >
                <svg className="w-3.5 h-3.5 fill-current text-gray-300" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>Share on X</span>
              </button>

              {/* Copy Link */}
              <button
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 rounded-xl bg-ink border border-line px-3 py-2 text-xs font-semibold text-gray-200 hover:bg-panel hover:text-white hover:border-gray-500 transition active:scale-95"
              >
                <span>{copied ? "✓" : "🔗"}</span>
                <span>{copied ? "Copied!" : "Copy Link"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* Download Canvas Card */}
              <button
                onClick={saveAsImage}
                title="Download share card image"
                className="inline-flex items-center gap-1.5 rounded-xl bg-ink border border-line px-3 py-2 text-xs font-semibold text-gray-300 hover:text-white hover:border-gray-500 transition active:scale-95"
              >
                <span>📸</span>
                <span className="hidden xs:inline">Save</span>
              </button>

              {/* Report */}
              <button
                onClick={report}
                disabled={reported}
                title="Report inappropriate content"
                className={`p-2 rounded-xl border text-xs transition active:scale-95 ${
                  reported
                    ? "text-red-400 border-red-500/40 bg-red-950/20"
                    : "text-gray-500 border-line hover:text-gray-300 hover:border-gray-600 bg-ink"
                }`}
              >
                🚩
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
