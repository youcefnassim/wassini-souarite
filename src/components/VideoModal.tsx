"use client";

import React, { useEffect, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, Sparkles, Eye, Calendar } from "lucide-react";
import { VideoItem } from "../types";
import { isOptimizableImageSrc } from "../lib/youtube";

interface VideoModalProps {
  video: VideoItem | null;
  allVideos: VideoItem[];
  onClose: () => void;
  onSelectVideo: (video: VideoItem) => void;
}

function buildEmbedUrl(rawUrl: string): string {
  const separator = rawUrl.includes("?") ? "&" : "?";
  return `${rawUrl}${separator}autoplay=1&rel=0`;
}

export default function VideoModal({
  video,
  allVideos,
  onClose,
  onSelectVideo,
}: VideoModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (!video) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [video]);

  // Handle ESC key to close
  useEffect(() => {
    if (!video) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [video, onClose]);

  // Prefer same-category videos, then fall back to remaining archive videos
  const relatedVideos = useMemo(() => {
    if (!video) return [];
    const others = allVideos.filter((v) => v.id !== video.id);
    const sameCategory = others.filter((v) => v.category === video.category);
    const differentCategory = others.filter((v) => v.category !== video.category);
    return [...sameCategory, ...differentCategory].slice(0, 3);
  }, [video, allVideos]);

  const renderPlayer = (current: VideoItem) => {
    if (
      current.platform === "YouTube" ||
      current.platform === "Vimeo" ||
      current.platform === "Facebook"
    ) {
      return (
        <iframe
          src={buildEmbedUrl(current.videoUrl)}
          title={current.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full rounded-2xl border border-white/10 shadow-2xl"
        />
      );
    }

    return (
      <div className="relative w-full h-full bg-[#111111] rounded-2xl overflow-hidden flex items-center justify-center border border-white/10 shadow-2xl">
        <video
          src={current.videoUrl}
          controls
          autoPlay
          className="w-full h-full object-cover"
        />
      </div>
    );
  };

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          key="video-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-xl p-4 sm:p-6 md:p-10 flex flex-col items-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl flex flex-col items-center"
          >
            {/* Top Control Bar */}
            <div className="w-full flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-xs md:text-sm text-[#B5B5B5] font-mono">
                <span className="text-[#E63946] font-bold uppercase">{"// Now Playing"}</span>
                <span>• {video.category}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2.5 rounded-full bg-white/10 hover:bg-[#E63946] text-white border border-white/15 transition-all duration-300 hover:scale-110 shadow-lg focus:outline-none"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Main Video Container */}
            <motion.div
              initial={{ scale: 0.96, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 16 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-full aspect-[16/9] mb-8"
            >
              {renderPlayer(video)}
            </motion.div>

            {/* Video Metadata & Description */}
            <div className="w-full glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 mb-12">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10 mb-6">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#E63946]/20 border border-[#E63946]/40 text-[#E63946] text-xs font-mono font-bold uppercase tracking-wider mb-3">
                    {video.category}
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-extrabold font-heading text-white leading-tight">
                    {video.title}
                  </h2>
                </div>

                <div className="flex items-center gap-4 text-xs sm:text-sm text-[#808080] font-mono">
                  <span className="flex items-center gap-1.5 text-white">
                    <Calendar className="w-4 h-4 text-[#4CC9F0]" />
                    {video.date}
                  </span>
                  <span className="flex items-center gap-1.5 text-[#B5B5B5]">
                    <Eye className="w-4 h-4 text-[#E63946]" />
                    {video.views}
                  </span>
                </div>
              </div>

              <p className="text-base sm:text-lg text-[#B5B5B5] font-light leading-relaxed max-w-4xl">
                {video.description}
              </p>
            </div>

            {/* Suggested Related Videos Section */}
            {relatedVideos.length > 0 && (
              <div className="w-full mb-12">
                <h3 className="text-xl sm:text-2xl font-bold font-heading text-white mb-6 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#4CC9F0]" />
                  <span>Suggested Related Documentaries</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedVideos.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => onSelectVideo(rel)}
                      className="group cursor-pointer glass-card rounded-2xl overflow-hidden border border-white/10 hover:border-[#E63946]/50 p-4 bg-[#111111]"
                    >
                      <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden mb-3 bg-black">
                        <Image
                          src={rel.thumbnailUrl}
                          alt={rel.title}
                          fill
                          unoptimized={!isOptimizableImageSrc(rel.thumbnailUrl)}
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                          <div className="w-10 h-10 rounded-full bg-[#E63946] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                            <Play className="w-4 h-4 fill-white translate-x-0.5" />
                          </div>
                        </div>
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                          {rel.duration}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#4CC9F0] font-mono uppercase font-bold">
                        {rel.category}
                      </span>
                      <h4 className="text-sm font-bold font-heading text-white group-hover:text-[#E63946] transition-colors line-clamp-2 mt-1">
                        {rel.title}
                      </h4>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
