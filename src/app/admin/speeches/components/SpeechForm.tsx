"use client";

import React, { useState, useRef, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft, Info } from "lucide-react";
import Link from "next/link";
import type { SpeechItem } from "../../../../types";

type Platform = "YouTube" | "Vimeo" | "Facebook" | "HTML5";

interface SpeechFormProps {
  mode: "create" | "edit";
  speech?: SpeechItem;
}

const PLATFORMS: Platform[] = ["YouTube", "Vimeo", "Facebook", "HTML5"];

const FIELD_CLASS =
  "w-full px-4 py-3 bg-[#0D0D0D] border border-white/10 rounded-xl text-white placeholder-[#444] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all text-sm";
const LABEL_CLASS =
  "block text-xs font-mono uppercase tracking-wider text-[#808080] mb-1.5 font-semibold";

export default function SpeechForm({ mode, speech }: SpeechFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const [form, setForm] = useState({
    title: speech?.title ?? "",
    event: speech?.event ?? "",
    date: speech?.date ?? "",
    location: speech?.location ?? "",
    videoUrl: speech?.videoUrl ?? "",
    thumbnailUrl: speech?.thumbnailUrl ?? "",
    platform: (speech?.platform ?? "YouTube") as Platform,
    description: speech?.description ?? "",
  });

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(
        mode === "create" ? "/api/speeches" : `/api/speeches/${speech!.id}`,
        {
          method: mode === "create" ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
      } else {
        setSuccess(mode === "create" ? "Speech created!" : "Changes saved!");
        redirectTimerRef.current = setTimeout(() => {
          router.push("/admin/speeches");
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
      <Link
        href="/admin/speeches"
        className="inline-flex items-center gap-1.5 text-xs text-[#555] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to speeches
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

      <div>
        <label htmlFor="speech-title" className={LABEL_CLASS}>Title *</label>
        <input
          id="speech-title"
          type="text"
          required
          maxLength={180}
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="e.g. The Immigrant Advantage"
          className={FIELD_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="speech-event" className={LABEL_CLASS}>Event / Summit *</label>
          <input
            id="speech-event"
            type="text"
            required
            maxLength={140}
            value={form.event}
            onChange={(e) => set("event", e.target.value)}
            placeholder="e.g. TEDx University of Michigan"
            className={FIELD_CLASS}
          />
        </div>
        <div>
          <label htmlFor="speech-platform" className={LABEL_CLASS}>Platform</label>
          <select
            id="speech-platform"
            value={form.platform}
            onChange={(e) => set("platform", e.target.value)}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="speech-date" className={LABEL_CLASS}>Date</label>
          <input
            id="speech-date"
            type="text"
            value={form.date}
            onChange={(e) => set("date", e.target.value)}
            placeholder="October 14, 2025"
            className={FIELD_CLASS}
          />
        </div>
        <div>
          <label htmlFor="speech-location" className={LABEL_CLASS}>Location</label>
          <input
            id="speech-location"
            type="text"
            value={form.location}
            onChange={(e) => set("location", e.target.value)}
            placeholder="Ann Arbor, MI"
            className={FIELD_CLASS}
          />
        </div>
      </div>

      <div>
        <label htmlFor="speech-videoUrl" className={LABEL_CLASS}>
          Video URL * <span className="normal-case text-[#4CC9F0]">(YouTube / Vimeo / Facebook)</span>
        </label>
        <input
          id="speech-videoUrl"
          type="url"
          required
          value={form.videoUrl}
          onChange={(e) => set("videoUrl", e.target.value)}
          placeholder="https://youtu.be/VIDEO_ID or https://vimeo.com/..."
          className={FIELD_CLASS}
        />
        <p className="text-[10px] text-[#555] mt-1 flex items-center gap-1">
          <Info className="w-3 h-3 inline" /> Share links are auto-converted to embeds; YouTube thumbnails auto-fill.
        </p>
      </div>

      <div>
        <label htmlFor="speech-thumbnailUrl" className={LABEL_CLASS}>
          Thumbnail URL <span className="normal-case text-[#555]">(auto-filled for YouTube)</span>
        </label>
        <input
          id="speech-thumbnailUrl"
          type="url"
          value={form.thumbnailUrl}
          onChange={(e) => set("thumbnailUrl", e.target.value)}
          placeholder="https://images.unsplash.com/…"
          className={FIELD_CLASS}
        />
      </div>

      <div>
        <label htmlFor="speech-description" className={LABEL_CLASS}>Description</label>
        <textarea
          id="speech-description"
          rows={4}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Key takeaways from the talk…"
          className={`${FIELD_CLASS} resize-none`}
        />
      </div>

      <div className="pt-2 flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E63946] hover:bg-[#d02c39] disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-[0_0_15px_rgba(230,57,70,0.3)]"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === "create" ? "Create Speech" : "Save Changes"}
        </button>
        <Link
          href="/admin/speeches"
          className="inline-flex items-center px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-[#B5B5B5] hover:text-white text-sm font-medium border border-white/10 transition-all"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

