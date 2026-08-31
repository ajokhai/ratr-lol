"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

export interface AdminReport {
  id: string;
  reason: string;
  createdAt: string;
}

export interface AdminPost {
  id: string;
  categorySlug: string;
  imageUrl: string;
  caption: string;
  nickname: string | null;
  twitterHandle: string | null;
  aiScore: number;
  aiRoast: string;
  hidden: boolean;
  reportCount: number;
  clicks: number;
  createdAt: string;
  ratingCount: number;
  relateCount: number;
  mehCount?: number;
  avgStars: number | null;
  reports: AdminReport[];
}

export interface AdminStats {
  totalPosts: number;
  reportedPosts: number;
  hiddenPosts: number;
  activePosts: number;
  totalRatings: number;
  totalRelates: number;
}

export default function AdminDashboard({
  initialPosts,
  initialStats,
}: {
  initialPosts: AdminPost[];
  initialStats: AdminStats;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [posts, setPosts] = useState<AdminPost[]>(initialPosts);
  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("newest");

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(15);
  const [totalItems, setTotalItems] = useState<number>(initialStats.totalPosts);
  const [totalPages, setTotalPages] = useState<number>(Math.ceil(initialStats.totalPosts / 15) || 1);

  // Selected post for modal editing
  const [editingPost, setEditingPost] = useState<AdminPost | null>(null);
  const [editFormData, setEditFormData] = useState({
    caption: "",
    nickname: "",
    twitterHandle: "",
    aiScore: 0,
    aiRoast: "",
    categorySlug: "dash",
    hidden: false,
  });
  const [editSaving, setEditSaving] = useState(false);

  // Deletion modal
  const [deletingPost, setDeletingPost] = useState<AdminPost | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Expanded reports dropdown state
  const [expandedReports, setExpandedReports] = useState<Record<string, boolean>>({});

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchPosts = async (targetPage = currentPage, targetPageSize = pageSize) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        category: categoryFilter,
        search: searchQuery,
        sort: sortBy,
        page: targetPage.toString(),
        pageSize: targetPageSize.toString(),
      });

      const res = await fetch(`/api/admin/posts?${params.toString()}`);
      if (res.status === 401) {
        startTransition(() => router.refresh());
        return;
      }
      const data = await res.json();
      if (data.posts) {
        setPosts(data.posts);
        setStats(data.stats);
        if (data.pagination) {
          setTotalItems(data.pagination.totalItems);
          setTotalPages(data.pagination.totalPages);
        }
      }
    } catch {
      showToast("Failed to refresh posts", "error");
    } finally {
      setLoading(false);
    }
  };

  // Reset to page 1 on filter/search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, categoryFilter, searchQuery, sortBy, pageSize]);

  // Debounced fetch on filter/search/page change
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchPosts(currentPage, pageSize);
    }, 200);
    return () => clearTimeout(handler);
  }, [statusFilter, categoryFilter, searchQuery, sortBy, currentPage, pageSize]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      startTransition(() => {
        router.refresh();
      });
    } catch {
      showToast("Failed to logout", "error");
    }
  };

  const toggleHidden = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/posts/${id}/toggle-hidden`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, hidden: data.hidden } : p))
        );
        setStats((prev) => ({
          ...prev,
          hiddenPosts: data.hidden ? prev.hiddenPosts + 1 : prev.hiddenPosts - 1,
          activePosts: data.hidden ? prev.activePosts - 1 : prev.activePosts + 1,
        }));
        showToast(data.hidden ? "Post hidden from public view" : "Post made visible to public");
      }
    } catch {
      showToast("Failed to toggle visibility", "error");
    }
  };

  const dismissReports = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/posts/${id}/dismiss-reports`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, reportCount: 0, reports: [] } : p))
        );
        setStats((prev) => ({
          ...prev,
          reportedPosts: Math.max(0, prev.reportedPosts - 1),
        }));
        showToast("Reports cleared for this post");
      }
    } catch {
      showToast("Failed to dismiss reports", "error");
    }
  };

  const openEditModal = (post: AdminPost) => {
    setEditingPost(post);
    setEditFormData({
      caption: post.caption,
      nickname: post.nickname || "",
      twitterHandle: post.twitterHandle || "",
      aiScore: post.aiScore,
      aiRoast: post.aiRoast,
      categorySlug: post.categorySlug,
      hidden: post.hidden,
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;

    setEditSaving(true);
    try {
      const res = await fetch(`/api/admin/posts/${editingPost.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editFormData),
      });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === editingPost.id
              ? {
                  ...p,
                  ...editFormData,
                  nickname: editFormData.nickname || null,
                  twitterHandle: editFormData.twitterHandle || null,
                }
              : p
          )
        );
        showToast("Post updated successfully");
        setEditingPost(null);
      } else {
        showToast(data.error || "Failed to update post", "error");
      }
    } catch {
      showToast("Error updating post", "error");
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeletePost = async () => {
    if (!deletingPost) return;
    setDeleteLoading(true);

    try {
      const res = await fetch(`/api/admin/posts/${deletingPost.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) => prev.filter((p) => p.id !== deletingPost.id));
        setStats((prev) => ({
          ...prev,
          totalPosts: prev.totalPosts - 1,
          reportedPosts: deletingPost.reportCount > 0 ? prev.reportedPosts - 1 : prev.reportedPosts,
          hiddenPosts: deletingPost.hidden ? prev.hiddenPosts - 1 : prev.hiddenPosts,
          activePosts: !deletingPost.hidden ? prev.activePosts - 1 : prev.activePosts,
        }));
        showToast("Post and associated data permanently deleted");
        setDeletingPost(null);
      } else {
        showToast(data.error || "Failed to delete post", "error");
      }
    } catch {
      showToast("Error deleting post", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const getCategoryInfo = (slug: string) => {
    return CATEGORIES.find((c) => c.slug === slug) || { emoji: "📦", name: slug };
  };

  return (
    <div className="container-page py-6 sm:py-8 flex flex-col gap-6">
      {/* Toast Alert */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl border text-xs font-semibold shadow-2xl flex items-center gap-2 transition transform animate-in fade-in slide-in-from-bottom-4 ${
            toast.type === "success"
              ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-300"
              : "bg-red-950/90 border-red-500/40 text-red-300"
          }`}
        >
          <span>{toast.type === "success" ? "✓" : "⚠️"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 bg-accent/15 border border-accent/30 text-accent text-xs font-bold px-2.5 py-1 rounded-lg">
              🛡️ Admin Mode
            </span>
            <span className="text-xs text-gray-500">Logged in as admin</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1.5">
            Content & Moderation Center
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="text-xs font-semibold text-gray-300 hover:text-white px-3 py-2 rounded-xl border border-line bg-panel hover:border-accent transition flex items-center gap-1.5"
          >
            <span>👀</span>
            <span>View Live Site</span>
          </Link>
          <button
            onClick={() => fetchPosts()}
            disabled={loading}
            className="text-xs font-semibold text-gray-300 hover:text-white px-3 py-2 rounded-xl border border-line bg-panel hover:bg-line/60 transition flex items-center gap-1.5"
            title="Refresh data"
          >
            <span className={loading ? "animate-spin" : ""}>🔄</span>
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            onClick={handleLogout}
            className="text-xs font-semibold text-red-400 hover:text-red-300 px-3 py-2 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 transition flex items-center gap-1.5"
          >
            <span>🚪</span>
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-panel border border-line rounded-xl p-3.5 flex flex-col">
          <span className="text-[11px] text-gray-400 font-medium">Total Posts</span>
          <span className="text-xl sm:text-2xl font-black text-white mt-1">{stats.totalPosts}</span>
          <span className="text-[10px] text-gray-500 mt-0.5">{stats.activePosts} active / {stats.hiddenPosts} hidden</span>
        </div>

        <div
          onClick={() => setStatusFilter("reported")}
          className={`cursor-pointer border rounded-xl p-3.5 flex flex-col transition ${
            stats.reportedPosts > 0
              ? "bg-red-950/20 border-red-500/40 hover:border-red-400"
              : "bg-panel border-line hover:border-accent"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-gray-400 font-medium">Reported</span>
            {stats.reportedPosts > 0 && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            )}
          </div>
          <span className={`text-xl sm:text-2xl font-black mt-1 ${stats.reportedPosts > 0 ? "text-red-400" : "text-white"}`}>
            {stats.reportedPosts}
          </span>
          <span className="text-[10px] text-gray-500 mt-0.5">Needs review</span>
        </div>

        <div
          onClick={() => setStatusFilter("hidden")}
          className="cursor-pointer bg-panel border border-line hover:border-accent rounded-xl p-3.5 flex flex-col transition"
        >
          <span className="text-[11px] text-gray-400 font-medium">Hidden Posts</span>
          <span className="text-xl sm:text-2xl font-black text-amber-400 mt-1">{stats.hiddenPosts}</span>
          <span className="text-[10px] text-gray-500 mt-0.5">Not shown publicly</span>
        </div>

        <div className="bg-panel border border-line rounded-xl p-3.5 flex flex-col">
          <span className="text-[11px] text-gray-400 font-medium">Total Ratings</span>
          <span className="text-xl sm:text-2xl font-black text-gold mt-1">{stats.totalRatings}</span>
          <span className="text-[10px] text-gray-500 mt-0.5">Star ratings cast</span>
        </div>

        <div className="bg-panel border border-line rounded-xl p-3.5 flex flex-col">
          <span className="text-[11px] text-gray-400 font-medium">Total Relates</span>
          <span className="text-xl sm:text-2xl font-black text-white mt-1">{stats.totalRelates}</span>
          <span className="text-[10px] text-gray-500 mt-0.5">Relatable clicks</span>
        </div>

        <div className="bg-panel border border-line rounded-xl p-3.5 flex flex-col">
          <span className="text-[11px] text-gray-400 font-medium">Active Posts</span>
          <span className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">{stats.activePosts}</span>
          <span className="text-[10px] text-gray-500 mt-0.5">Live on feed</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-panel border border-line rounded-2xl p-4 flex flex-col gap-3.5">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search caption, nickname, @twitter, id..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-ink border border-line rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-gray-500 focus:border-accent focus:outline-none transition"
            />
            <span className="absolute left-3 top-2.5 text-gray-500 text-xs">🔍</span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-gray-500 hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Status Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
            {[
              { id: "all", label: "All Posts" },
              { id: "reported", label: `⚠️ Reported (${stats.reportedPosts})` },
              { id: "hidden", label: `🔒 Hidden (${stats.hiddenPosts})` },
              { id: "active", label: `✅ Active (${stats.activePosts})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  statusFilter === tab.id
                    ? "bg-accent text-white shadow-sm shadow-accent/20"
                    : "bg-ink border border-line text-gray-400 hover:text-white hover:border-line/80"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary Selectors (Category + Sort) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line/60">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 custom-scrollbar">
            <button
              onClick={() => setCategoryFilter("all")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                categoryFilter === "all"
                  ? "bg-white/10 text-white border border-white/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              All Categories
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.slug}
                onClick={() => setCategoryFilter(c.slug)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition flex items-center gap-1 ${
                  categoryFilter === c.slug
                    ? "bg-white/10 text-white border border-white/30"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <span>{c.emoji}</span>
                <span>{c.name.replace("Rate My ", "")}</span>
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-ink border border-line rounded-lg px-2.5 py-1 text-xs text-gray-200 focus:outline-none focus:border-accent"
            >
              <option value="newest">⚡ Newest First</option>
              <option value="oldest">🕰️ Oldest First</option>
              <option value="reported">🚨 Most Reported</option>
              <option value="score_high">🔥 Highest AI Score</option>
              <option value="score_low">📉 Lowest AI Score</option>
              <option value="ratings">⭐ Most Ratings</option>
              <option value="relates">🤝 Most Relates</option>
            </select>
          </div>
        </div>
      </div>

      {/* Posts List */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-gray-400">
            Showing {posts.length} {posts.length === 1 ? "post" : "posts"}
          </span>
        </div>

        {posts.length === 0 ? (
          <div className="bg-panel border border-line rounded-2xl p-12 text-center flex flex-col items-center justify-center">
            <span className="text-4xl mb-2">🔍</span>
            <h3 className="text-base font-bold text-white">No posts match your filters</h3>
            <p className="text-xs text-gray-400 mt-1 max-w-sm">
              Try adjusting your search query, status, or category filter to view other posts.
            </p>
            <button
              onClick={() => {
                setStatusFilter("all");
                setCategoryFilter("all");
                setSearchQuery("");
              }}
              className="mt-4 px-3.5 py-1.5 bg-ink border border-line rounded-xl text-xs font-semibold text-white hover:border-accent transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {posts.map((post) => {
              const cat = getCategoryInfo(post.categorySlug);
              const isReportsExpanded = !!expandedReports[post.id];

              return (
                <div
                  key={post.id}
                  className={`bg-panel border rounded-2xl p-4 transition flex flex-col md:flex-row gap-4 items-start ${
                    post.reportCount > 0
                      ? "border-red-500/40 bg-red-950/10"
                      : post.hidden
                      ? "border-amber-500/30 opacity-75"
                      : "border-line hover:border-line/80"
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative w-full sm:w-36 h-36 rounded-xl overflow-hidden bg-ink shrink-0 border border-line/60">
                    <Image
                      src={post.imageUrl}
                      alt={post.caption}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      <span className="px-2 py-0.5 rounded-md bg-black/80 backdrop-blur text-[10px] font-bold text-white border border-white/10">
                        {cat.emoji} {cat.name.replace("Rate My ", "")}
                      </span>
                    </div>
                    {post.hidden && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="px-2 py-1 bg-amber-500/90 text-black text-[11px] font-black rounded-lg uppercase tracking-wider">
                          🔒 Hidden
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content & Details */}
                  <div className="flex-1 flex flex-col gap-2 min-w-0 w-full">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-white truncate">
                          {post.nickname || "Anonymous"}
                        </span>
                        {post.twitterHandle && (
                          <a
                            href={`https://x.com/${post.twitterHandle}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-accent hover:underline flex items-center gap-0.5 font-medium"
                          >
                            <span>𝕏</span>
                            <span>@{post.twitterHandle}</span>
                          </a>
                        )}
                        <span className="text-[11px] text-gray-500">
                          • {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Status Badges */}
                      <div className="flex items-center gap-1.5">
                        {post.reportCount > 0 && (
                          <span className="px-2 py-0.5 rounded-lg bg-red-500/20 border border-red-500/40 text-red-400 text-[11px] font-bold">
                            ⚠️ {post.reportCount} {post.reportCount === 1 ? "Report" : "Reports"}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-lg bg-accent/15 border border-accent/30 text-accent text-[11px] font-black">
                          🔥 {post.aiScore.toFixed(1)}/10
                        </span>
                      </div>
                    </div>

                    {/* Caption */}
                    <p className="text-xs sm:text-sm text-gray-200 line-clamp-2">
                      {post.caption}
                    </p>

                    {/* AI Roast Quote */}
                    {post.aiRoast && (
                      <div className="bg-ink/70 border border-line/60 rounded-xl p-2.5 text-xs text-gray-400 italic">
                        <span className="text-accent font-semibold not-italic mr-1.5">AI Roast:</span>
                        &ldquo;{post.aiRoast}&rdquo;
                      </div>
                    )}

                    {/* Engagement Stats */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-400 pt-1">
                      <span className="flex items-center gap-1">
                        <span className="text-gold font-bold">⭐ {post.avgStars ? post.avgStars.toFixed(1) : "—"}</span>
                        <span>({post.ratingCount} {post.ratingCount === 1 ? "rating" : "ratings"})</span>
                      </span>
                      <span>•</span>
                      <span>🤝 {post.relateCount} same</span>
                      <span>•</span>
                      <span>😒 {post.mehCount ?? 0} mehs</span>
                      <span>•</span>
                      <span>👁️ {post.clicks} clicks</span>
                      <span>•</span>
                      <span className="text-gray-500 font-mono text-[10px]">ID: {post.id}</span>
                    </div>

                    {/* Report Reasons Box (if reported) */}
                    {post.reportCount > 0 && post.reports.length > 0 && (
                      <div className="mt-1 bg-red-950/20 border border-red-500/30 rounded-xl p-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-red-400 flex items-center gap-1">
                            <span>🚨 User Reports</span>
                          </span>
                          <button
                            onClick={() =>
                              setExpandedReports((prev) => ({
                                ...prev,
                                [post.id]: !prev[post.id],
                              }))
                            }
                            className="text-[10px] text-red-300 hover:underline"
                          >
                            {isReportsExpanded ? "Collapse" : `View ${post.reports.length} reasons`}
                          </button>
                        </div>
                        {isReportsExpanded && (
                          <ul className="mt-2 space-y-1 text-[11px] text-red-200/90 pl-3 list-disc">
                            {post.reports.map((r) => (
                              <li key={r.id}>
                                <span className="font-medium">{r.reason || "No reason specified"}</span>
                                <span className="text-[10px] text-gray-500 ml-2">
                                  ({new Date(r.createdAt).toLocaleString()})
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions Column */}
                  <div className="flex sm:flex-col items-center gap-2 shrink-0 self-stretch sm:self-center justify-end w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-line/60">
                    <Link
                      href={`/p/${post.id}`}
                      target="_blank"
                      className="px-2.5 py-1.5 rounded-xl bg-ink border border-line hover:border-accent text-xs font-semibold text-gray-300 hover:text-white transition flex items-center justify-center gap-1.5 w-full"
                      title="View public page"
                    >
                      <span>🔗</span>
                      <span>View</span>
                    </Link>

                    <button
                      onClick={() => toggleHidden(post.id)}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition flex items-center justify-center gap-1.5 w-full ${
                        post.hidden
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25"
                          : "bg-ink border-line text-gray-300 hover:text-white hover:border-line/80"
                      }`}
                      title={post.hidden ? "Unhide post" : "Hide post from feed"}
                    >
                      <span>{post.hidden ? "🔓" : "🔒"}</span>
                      <span>{post.hidden ? "Unhide" : "Hide"}</span>
                    </button>

                    {post.reportCount > 0 && (
                      <button
                        onClick={() => dismissReports(post.id)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 text-xs font-semibold transition flex items-center justify-center gap-1.5 w-full"
                        title="Clear all reports and reset count"
                      >
                        <span>🛡️</span>
                        <span>Dismiss</span>
                      </button>
                    )}

                    <button
                      onClick={() => openEditModal(post)}
                      className="px-2.5 py-1.5 rounded-xl bg-ink border border-line hover:border-accent text-xs font-semibold text-gray-300 hover:text-white transition flex items-center justify-center gap-1.5 w-full"
                      title="Edit post details"
                    >
                      <span>✏️</span>
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => setDeletingPost(post)}
                      className="px-2.5 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition flex items-center justify-center gap-1.5 w-full"
                      title="Permanently delete post"
                    >
                      <span>🗑️</span>
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Bar */}
        {totalItems > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-panel border border-line rounded-2xl p-3.5 mt-2 text-xs">
            <div className="flex items-center gap-3 text-gray-400">
              <span>
                Showing <strong className="text-white">{(currentPage - 1) * pageSize + 1}</strong> to{" "}
                <strong className="text-white">{Math.min(currentPage * pageSize, totalItems)}</strong> of{" "}
                <strong className="text-white">{totalItems}</strong> posts
              </span>

              <div className="hidden sm:flex items-center gap-1.5 ml-2 border-l border-line pl-3">
                <span className="text-gray-500">Per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="bg-ink border border-line rounded-lg px-2 py-0.5 text-xs text-white focus:outline-none focus:border-accent"
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1 || loading}
                className="px-2.5 py-1 rounded-xl bg-ink border border-line text-gray-300 hover:text-white hover:border-accent disabled:opacity-30 disabled:hover:border-line transition"
              >
                ← Prev
              </button>

              <div className="flex items-center gap-1 px-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum = i + 1;
                  if (totalPages > 5) {
                    if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-7 h-7 rounded-xl font-bold transition text-xs flex items-center justify-center ${
                        currentPage === pageNum
                          ? "bg-accent text-white shadow-sm shadow-accent/20"
                          : "bg-ink border border-line text-gray-400 hover:text-white hover:border-accent"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages || loading}
                className="px-2.5 py-1 rounded-xl bg-ink border border-line text-gray-300 hover:text-white hover:border-accent disabled:opacity-30 disabled:hover:border-line transition"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Post Modal */}
      {editingPost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-panel border border-line rounded-2xl w-full max-w-lg p-6 shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-4 border-b border-line">
              <h3 className="text-lg font-black text-white">✏️ Edit Post</h3>
              <button
                onClick={() => setEditingPost(null)}
                className="text-gray-400 hover:text-white text-lg leading-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Category
                </label>
                <select
                  value={editFormData.categorySlug}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, categorySlug: e.target.value })
                  }
                  className="w-full bg-ink border border-line rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Caption
                </label>
                <textarea
                  rows={2}
                  value={editFormData.caption}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, caption: e.target.value })
                  }
                  className="w-full bg-ink border border-line rounded-xl p-3 text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Nickname
                  </label>
                  <input
                    type="text"
                    value={editFormData.nickname}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, nickname: e.target.value })
                    }
                    className="w-full bg-ink border border-line rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    𝕏 Twitter Handle
                  </label>
                  <input
                    type="text"
                    value={editFormData.twitterHandle}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, twitterHandle: e.target.value })
                    }
                    className="w-full bg-ink border border-line rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    AI Score (0.0 - 10.0)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={editFormData.aiScore}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, aiScore: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full bg-ink border border-line rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.hidden}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, hidden: e.target.checked })
                      }
                      className="rounded border-line bg-ink text-accent focus:ring-accent"
                    />
                    <span className="text-xs font-semibold text-gray-300">
                      Hidden from public
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  AI Roast Text
                </label>
                <textarea
                  rows={3}
                  value={editFormData.aiRoast}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, aiRoast: e.target.value })
                  }
                  className="w-full bg-ink border border-line rounded-xl p-3 text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-line">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-ink border border-line"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-accent hover:brightness-110 disabled:opacity-50 transition"
                >
                  {editSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingPost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-panel border border-red-500/40 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <div className="flex items-center gap-3 text-red-400 mb-4">
              <span className="text-3xl">⚠️</span>
              <div>
                <h3 className="text-base font-black text-white">Permanently Delete Post?</h3>
                <p className="text-xs text-gray-400">This action cannot be undone.</p>
              </div>
            </div>

            <div className="bg-ink rounded-xl p-3 border border-line mb-4 text-xs text-gray-300">
              <p className="font-semibold text-white truncate">&ldquo;{deletingPost.caption}&rdquo;</p>
              <p className="text-[11px] text-gray-500 mt-1">
                By {deletingPost.nickname || "Anonymous"} • {deletingPost.ratingCount} ratings • {deletingPost.relateCount} relates
              </p>
            </div>

            <p className="text-xs text-gray-400 mb-6">
              Deleting this post will also remove all its associated user ratings, relates, and reports from the database.
            </p>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingPost(null)}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white bg-ink border border-line"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeletePost}
                disabled={deleteLoading}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 disabled:opacity-50 transition"
              >
                {deleteLoading ? "Deleting..." : "Yes, Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
