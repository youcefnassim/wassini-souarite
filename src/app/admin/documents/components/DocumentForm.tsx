"use client";

import React, { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft, Info } from "lucide-react";
import Link from "next/link";
import type { VideoItem, VideoCategory } from "../../../../types";
import { CATEGORIES } from "../../../../data/mockData";

type Platform = "YouTube" | "Vimeo" | "Facebook" | "HTML5";
type Badge = "Most Watched" | "Trending" | "Editor's Pick";

interface DocumentFormProps {
  mode: "create" | "edit";
  document?: VideoItem;
}

const PLATFORMS: Platform[] = ["YouTube", "Vimeo", "Facebook", "HTML5"];
const BADGES: Badge[] = ["Most Watched", "Trending", "Editor's Pick"];

const FIELD_CLASS =
  "w-full px-4 py-3 bg-[#0D0D0D] border border-white/10 rounded-xl text-white placeholder-[#444] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all text-sm";
const LABEL_CLASS =
  "block text-xs font-mono uppercase tracking-wider text-[#808080] mb-1.5 font-semibold";

export default function DocumentForm({ mode, document: doc }: DocumentFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: doc?.title ?? "",
    duration: doc?.duration ?? "",
    category: (doc?.category ?? "Daily Vlogs") as VideoCategory,
    videoUrl: doc?.videoUrl ?? "",
    thumbnailUrl: doc?.thumbnailUrl ?? "",
    platform: (doc?.platform ?? "YouTube") as Platform,
    views: doc?.views ?? "",
    date: doc?.date ?? "",
    description: doc?.description ?? "",
    isFeatured: doc?.isFeatured ?? false,
    badge: (doc?.badge ?? "") as Badge | "",
  });

  const set = (field: string, value: unknown) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const payload = {
      title: form.title,
      duration: form.duration,
      category: form.category,
      videoUrl: form.videoUrl,
      thumbnailUrl: form.thumbnailUrl,
      platform: form.platform,
      views: form.views,
      date: form.date,
      description: form.description,
      isFeatured: form.isFeatured,
      badge: form.badge || undefined,
    };

    try {
      const res = await fetch(
        mode === "create" ? "/api/documents" : `/api/documents/${doc!.id}`,
        {
          method: mode === "create" ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
      } else {
        setSuccess(mode === "create" ? "Document created!" : "Changes saved!");
        setTimeout(() => {
          router.push("/admin/documents");
          router.refresh();
        }, 700);
      }
    } catch {
      setError("Network error – please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-[#111111] border border-white/8 rounded-2xl p-6 md:p-8 space-y-6 max-w-2xl"
    >
      {/* Back link */}
      <Link
        href="/admin/documents"
        className="inline-flex items-center gap-1.5 text-xs text-[#555] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to documents
      </Link>

      {error && (
        <div className="p-3 rounded-xl bg-[#E63946]/15 border border-[#E63946]/40 text-sm text-white">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-xl bg-[#4CC9F0]/15 border border-[#4CC9F0]/40 text-sm text-white">
          {success}
        </div>
      )}

      {/* Title */}
      <div>
        <label htmlFor="title" className={LABEL_CLASS}>Title *</label>
        <input
          id="title"
          type="text"
          required
          maxLength={160}
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="e.g. From Algiers to New York City"
          className={FIELD_CLASS}
        />
      </div>

      {/* Video URL */}
      <div>
        <label htmlFor="videoUrl" className={LABEL_CLASS}>
          Video URL * <span className="normal-case text-[#4CC9F0]">(YouTube, Vimeo, Facebook or MP4)</span>
        </label>
        <input
          id="videoUrl"
          type="url"
          required
          value={form.videoUrl}
          onChange={(e) => set("videoUrl", e.target.value)}
          placeholder="https://youtu.be/VIDEO_ID or https://vimeo.com/..."
          className={FIELD_CLASS}
        />
        <p className="text-[10px] text-[#555] mt-1 flex items-center gap-1">
          <Info className="w-3 h-3 inline" /> YouTube, Vimeo &amp; Facebook share links auto-convert to embeds; YouTube thumbnail auto-fills.
        </p>
      </div>

      {/* Thumbnail URL */}
      <div>
        <label htmlFor="thumbnailUrl" className={LABEL_CLASS}>
          Thumbnail URL <span className="normal-case text-[#555]">(auto-filled for YouTube)</span>
        </label>
        <input
          id="thumbnailUrl"
          type="url"
          value={form.thumbnailUrl}
          onChange={(e) => set("thumbnailUrl", e.target.value)}
          placeholder="https://images.unsplash.com/…"
          className={FIELD_CLASS}
        />
      </div>

      {/* Category & Platform */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="category" className={LABEL_CLASS}>Category *</label>
          <select
            id="category"
            value={form.category}
            onChange={(e) => set("category", e.target.value as VideoCategory)}
            className={FIELD_CLASS}
            required
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#111111]">
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="platform" className={LABEL_CLASS}>Platform</label>
          <select
            id="platform"
            value={form.platform}
            onChange={(e) => set("platform", e.target.value as Platform)}
            className={FIELD_CLASS}
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p} className="bg-[#111111]">
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Duration, Views, Date */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="duration" className={LABEL_CLASS}>Duration</label>
          <input
            id="duration"
            type="text"
            value={form.duration}
            onChange={(e) => set("duration", e.target.value)}
            placeholder="12:34"
            className={FIELD_CLASS}
          />
        </div>
        <div>
          <label htmlFor="views" className={LABEL_CLASS}>Views</label>
          <input
            id="views"
            type="text"
            value={form.views}
            onChange={(e) => set("views", e.target.value)}
            placeholder="1.2M views"
            className={FIELD_CLASS}
          />
        </div>
        <div>
          <label htmlFor="date" className={LABEL_CLASS}>Date</label>
          <input
            id="date"
            type="text"
            value={form.date}
            onChange={(e) => set("date", e.target.value)}
            placeholder="Jan 2026"
            className={FIELD_CLASS}
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className={LABEL_CLASS}>Description</label>
        <textarea
          id="description"
          rows={4}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="A short description of the video…"
          className={`${FIELD_CLASS} resize-none`}
        />
      </div>

      {/* Featured & Badge */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="badge" className={LABEL_CLASS}>Badge</label>
          <select
            id="badge"
            value={form.badge}
            onChange={(e) => set("badge", e.target.value as Badge | "")}
            className={FIELD_CLASS}
          >
            <option value="" className="bg-[#111111]">None</option>
            {BADGES.map((b) => (
              <option key={b} value={b} className="bg-[#111111]">
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 pt-6">
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={form.isFeatured}
              onChange={(e) => set("isFeatured", e.target.checked)}
            />
            <div className="w-10 h-5 bg-[#2A2A2A] rounded-full peer peer-checked:bg-[#E63946] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-5 after:shadow" />
            <span className="ml-3 text-sm font-medium text-[#B5B5B5]">Featured on homepage</span>
          </label>
        </div>
      </div>

      {/* Submit */}
      <div className="pt-2 flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E63946] hover:bg-[#d02c39] disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-[0_0_15px_rgba(230,57,70,0.3)]"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === "create" ? "Create Document" : "Save Changes"}
        </button>
        <Link
          href="/admin/documents"
          className="inline-flex items-center px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-[#B5B5B5] hover:text-white text-sm font-medium border border-white/10 transition-all"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

