"use client";

import React, { useState, useMemo, useDeferredValue } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Play, Search, Sparkles } from "lucide-react";
import { VideoItem } from "../types";
import { CATEGORIES } from "../data/mockData";
import { isOptimizableImageSrc } from "../lib/youtube";

interface LifeInAmericaProps {
  videos: VideoItem[];
  onWatchVideo: (video: VideoItem) => void;
}

export default function LifeInAmerica({ videos, onWatchVideo }: LifeInAmericaProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const deferredSearch = useDeferredValue(searchQuery);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of videos) {
      counts.set(v.category, (counts.get(v.category) ?? 0) + 1);
    }
    return counts;
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return videos.filter((video) => {
      const matchesCategory =
        selectedCategory === "All" || video.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        video.title.toLowerCase().includes(query) ||
        video.description.toLowerCase().includes(query) ||
        video.category.toLowerCase().includes(query)
      );
    });
  }, [videos, selectedCategory, deferredSearch]);

  return (
    <section id="life-in-america" className="py-28 px-6 md:px-12 relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-8">
          <div>
            <span className="text-[#4CC9F0] font-mono text-xs md:text-sm uppercase tracking-widest font-semibold block mb-2">
              {"// The American Chronicles"}
            </span>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold font-heading tracking-tight text-white">
              Life in <span className="text-[#E63946]">America.</span>
            </h2>
            <p className="text-sm md:text-base text-[#B5B5B5] mt-3 max-w-2xl font-light">
              Explore the video archive documenting coast-to-coast adventures, daily vlogs, and cultural discoveries.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#808080]" />
            <input
              type="search"
              placeholder="Search vlogs, cities, topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-[#111111] border border-white/10 rounded-2xl text-white text-sm placeholder-[#808080] focus:outline-none focus:border-[#E63946] focus:ring-1 focus:ring-[#E63946] transition-all shadow-inner"
            />
          </div>
        </div>

        {/* Dynamic Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide uppercase transition-all shrink-0 border ${
              selectedCategory === "All"
                ? "bg-[#E63946] text-white border-[#E63946] shadow-[0_0_20px_rgba(230,57,70,0.5)]"
                : "bg-[#111111] text-[#B5B5B5] border-white/10 hover:border-white/30 hover:text-white"
            }`}
          >
            All Archive ({videos.length})
          </button>

          {CATEGORIES.map((category) => {
            const count = categoryCounts.get(category) ?? 0;
            if (count === 0) return null;
            const isSelected = selectedCategory === category;

            return (
              <button
                type="button"
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide uppercase transition-all shrink-0 border ${
                  isSelected
                    ? "bg-[#E63946] text-white border-[#E63946] shadow-[0_0_20px_rgba(230,57,70,0.5)]"
                    : "bg-[#111111] text-[#B5B5B5] border-white/10 hover:border-white/30 hover:text-white"
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        {/* Responsive Archive Grid */}
        {filteredVideos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                onClick={() => onWatchVideo(video)}
                className="cursor-pointer group glass-card rounded-3xl overflow-hidden border border-white/10 hover:border-[#E63946]/60 relative shadow-2xl bg-[#111111] flex flex-col"
              >
                {/* Thumbnail Container */}
                <div className="relative w-full overflow-hidden bg-[#0a0a0a] aspect-[4/3]">
                  <Image
                    src={video.thumbnailUrl}
                    alt={video.title}
                    fill
                    unoptimized={!isOptimizableImageSrc(video.thumbnailUrl)}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700 contrast-105"
                  />

                  {/* Dark Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-black/50 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

                  {/* Category Tag */}
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/80 border border-white/10 text-[#4CC9F0] text-xs font-mono font-bold uppercase tracking-wider shadow-lg">
                    {video.category}
                  </div>

                  {/* Duration Tag */}
                  <div className="absolute top-4 right-4 px-2.5 py-1 rounded-lg bg-black/80 text-white text-xs font-mono font-semibold border border-white/10">
                    {video.duration}
                  </div>

                  {/* Glowing Play Icon Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-[#E63946]/90 text-white flex items-center justify-center shadow-[0_0_20px_#E63946] scale-90 opacity-85 group-hover:scale-110 group-hover:opacity-100 transition-all duration-300">
                      <Play className="w-6 h-6 fill-white translate-x-0.5" />
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#808080] font-mono mb-2">
                      <span>{video.date}</span>
                      <span>{video.views}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold font-heading text-white group-hover:text-[#E63946] transition-colors leading-snug line-clamp-2">
                      {video.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#B5B5B5] mt-2 line-clamp-2 font-light">
                      {video.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredVideos.length === 0 && (
          <div className="text-center py-20 glass-panel rounded-3xl border border-white/10">
            <Sparkles className="w-12 h-12 text-[#E63946] mx-auto mb-4 animate-pulse" />
            <h3 className="text-xl font-heading font-bold text-white mb-2">
              {videos.length === 0 ? "Stories Coming Soon" : "No Stories Found"}
            </h3>
            <p className="text-[#B5B5B5] text-sm max-w-md mx-auto">
              {videos.length === 0
                ? "New documentaries and daily vlogs from the Life in America archive will appear here shortly."
                : `We couldn't find any documentaries matching "${searchQuery || selectedCategory}". Try clearing filters or searching for another topic.`}
            </p>
            {videos.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#E63946] text-white text-sm font-semibold shadow-lg hover:bg-[#d02c39] transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
