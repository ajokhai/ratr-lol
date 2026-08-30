"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORIES } from "@/lib/categories";

export default function UploadForm({
  categorySlug: initialCategorySlug,
}: {
  categorySlug?: string;
}) {
  const router = useRouter();
  const enabledCategories = CATEGORIES.filter((c) => c.enabled);
  const [categorySlug, setCategorySlug] = useState(
    initialCategorySlug || enabledCategories[0]?.slug || "dash"
  );
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [nickname, setNickname] = useState("");
  const [twitterHandle, setTwitterHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCategory = enabledCategories.find((c) => c.slug === categorySlug);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Pick a photo first.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("caption", caption);
      formData.append("nickname", nickname);
      formData.append("twitterHandle", twitterHandle);
      formData.append("categorySlug", categorySlug);

      const res = await fetch("/api/posts", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      router.push(`/c/${categorySlug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      <div>
        <label className="text-xs font-semibold text-gray-400 block mb-1.5">
          Category
        </label>
        <select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          className="w-full rounded-md bg-panel border border-line px-3 py-2 text-white font-medium focus:outline-none focus:border-accent"
        >
          {enabledCategories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.emoji} {c.name}
            </option>
          ))}
        </select>
        {selectedCategory && (
          <p className="text-xs text-gray-500 mt-1 italic">{selectedCategory.tagline}</p>
        )}
      </div>

      <label className="rounded-xl border border-dashed border-line bg-panel p-6 text-center cursor-pointer hover:border-accent/60 transition">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="preview" className="max-h-64 mx-auto rounded-lg object-contain" />
        ) : (
          <div className="py-6 flex flex-col items-center gap-2 text-gray-400">
            <span className="text-3xl">📸</span>
            <span className="font-medium text-sm text-gray-300">Click or tap to upload a photo</span>
            <span className="text-xs text-gray-500">JPG, PNG, WebP up to 8MB</span>
          </div>
        )}
        <input type="file" accept="image/*" onChange={onFileChange} className="hidden" />
      </label>

      <input
        placeholder="Caption (optional)"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        maxLength={200}
        className="rounded-md bg-panel border border-line px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-accent"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          placeholder="Nickname (optional)"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={40}
          className="rounded-md bg-panel border border-line px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-accent text-sm"
        />
        <div className="relative flex items-center">
          <span className="absolute left-3 text-gray-500 text-sm pointer-events-none">@</span>
          <input
            placeholder="Twitter / X (optional)"
            value={twitterHandle}
            onChange={(e) => setTwitterHandle(e.target.value.replace(/^@/, ""))}
            maxLength={30}
            className="w-full rounded-md bg-panel border border-line pl-7 pr-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-accent text-sm"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-red-950/40 border border-red-800 text-xs text-red-300">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-accent px-4 py-2.5 font-medium text-white hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <span className="animate-spin text-sm">⏳</span>
            <span>Roasting & Scoring…</span>
          </>
        ) : (
          <span>Post & Get Roasted 🔥</span>
        )}
      </button>
    </form>
  );
}
