"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Play, ChevronLeft, ChevronRight, Flame, Star, TrendingUp, Eye } from "lucide-react";
import { VideoItem } from "../types";
import { isOptimizableImageSrc } from "../lib/youtube";

interface HighlightsProps {
  videos: VideoItem[];
  onWatchVideo: (video: VideoItem) => void;
}

export default function Highlights({ videos, onWatchVideo }: HighlightsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.8;
      scrollRef.current.scrollTo({
        left: direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const getBadgeIcon = (badge?: string) => {
    switch (badge) {
      case "Most Watched":
        return <Eye className="w-3.5 h-3.5 text-[#4CC9F0]" />;
      case "Trending":
        return <Flame className="w-3.5 h-3.5 text-[#E63946]" />;
      case "Editor's Pick":
        return <Star className="w-3.5 h-3.5 text-[#FFD166]" />;
      default:
        return <TrendingUp className="w-3.5 h-3.5 text-white" />;
    }
  };

  const getBadgeStyle = (badge?: string) => {
    switch (badge) {
      case "Most Watched":
        return "bg-[#4CC9F0]/20 border-[#4CC9F0]/50 text-[#4CC9F0]";
      case "Trending":
        return "bg-[#E63946]/20 border-[#E63946]/50 text-[#E63946]";
      case "Editor's Pick":
        return "bg-[#FFD166]/20 border-[#FFD166]/50 text-[#FFD166]";
      default:
        return "bg-white/10 border-white/20 text-white";
    }
  };

  return (
    <section
      id="highlights"
      className="py-24 px-6 md:px-12 bg-[#111111]/90 relative overflow-hidden border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header with Carousel Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-[#E63946] font-mono text-xs md:text-sm uppercase tracking-widest font-semibold block mb-2">
              {"// Curated Documentaries"}
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold font-heading tracking-tight text-white">
              Featured <span className="text-[#4CC9F0]">Highlights.</span>
            </h2>
          </div>

          {/* Scroll Buttons */}
          {videos.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleScroll("left")}
                className="p-3 rounded-full bg-[#1B1B1B] hover:bg-[#E63946] text-white border border-white/10 transition-all duration-300 shadow-lg hover:scale-105 active:scale-95 focus:outline-none"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll("right")}
                className="p-3 rounded-full bg-[#1B1B1B] hover:bg-[#E63946] text-white border border-white/10 transition-all duration-300 shadow-lg hover:scale-105 active:scale-95 focus:outline-none"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* Horizontal Carousel Track */}
        {videos.length === 0 ? (
          <div className="text-center py-16 glass-panel rounded-3xl border border-white/10">
            <Flame className="w-10 h-10 text-[#E63946] mx-auto mb-3 opacity-70" />
            <p className="text-white font-heading font-bold text-lg">Highlights Coming Soon</p>
            <p className="text-sm text-[#808080] mt-1">
              Featured documentaries and curated stories will be showcased here shortly.
            </p>
          </div>
        ) : (
        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto pb-8 pt-2 no-scrollbar scroll-smooth snap-x snap-mandatory"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {videos.map((video, idx) => (
            <motion.div
              key={video.id}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              onClick={() => onWatchVideo(video)}
              className="min-w-[300px] sm:min-w-[420px] md:min-w-[480px] snap-start cursor-pointer group glass-card rounded-3xl overflow-hidden flex flex-col border border-white/10 hover:border-[#E63946]/50 relative shadow-2xl"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0a0a0a]">
                <Image
                  src={video.thumbnailUrl}
                  alt={video.title}
                  fill
                  unoptimized={!isOptimizableImageSrc(video.thumbnailUrl)}
                  sizes="(max-width: 640px) 300px, (max-width: 768px) 420px, 480px"
                  className="object-cover group-hover:scale-105 transition-transform duration-700 contrast-105"
                />

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-black/40 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

                {/* Featured Badge Top Left */}
                {video.badge && (
                  <div
                    className={`absolute top-4 left-4 px-3 py-1.5 rounded-full backdrop-blur-md border flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider shadow-lg ${getBadgeStyle(
                      video.badge
                    )}`}
                  >
                    {getBadgeIcon(video.badge)}
                    <span>{video.badge}</span>
                  </div>
                )}

                {/* Duration Badge Top Right */}
                <div className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-black/80 text-white text-xs font-mono font-semibold border border-white/10">
                  {video.duration}
                </div>

                {/* Play Button Overlay (Centered) */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-[#E63946]/90 text-white flex items-center justify-center shadow-[0_0_25px_#E63946] scale-90 opacity-90 group-hover:scale-110 group-hover:opacity-100 transition-all duration-300">
                    <Play className="w-7 h-7 fill-white translate-x-0.5" />
                  </div>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-6 flex-1 flex flex-col justify-between bg-gradient-to-b from-[#111111] to-[#1B1B1B]">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#808080] font-mono mb-2">
                    <span className="text-[#4CC9F0] font-semibold uppercase">{video.category}</span>
                    <span>
                      {video.date} • {video.views}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold font-heading text-white group-hover:text-[#E63946] transition-colors line-clamp-2 leading-snug">
                    {video.title}
                  </h3>
                  <p className="text-sm text-[#B5B5B5] mt-2 line-clamp-2 font-light">
                    {video.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-white group-hover:text-[#E63946] transition-colors">
                  <span>Watch Feature</span>
                  <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
