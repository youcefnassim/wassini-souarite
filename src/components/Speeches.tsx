"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Play, Calendar, MapPin, Mic, ArrowUpRight } from "lucide-react";
import { SpeechItem } from "../types";
import { isOptimizableImageSrc } from "../lib/youtube";

interface SpeechesProps {
  speeches: SpeechItem[];
  onWatchSpeech: (speech: SpeechItem) => void;
}

export default function Speeches({ speeches, onWatchSpeech }: SpeechesProps) {
  return (
    <section id="speeches" className="py-28 px-6 md:px-12 bg-[#111111]/90 relative overflow-hidden border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-8">
          <div>
            <span className="text-[#E63946] font-mono text-xs md:text-sm uppercase tracking-widest font-semibold block mb-2">
              {"// On the Stage"}
            </span>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold font-heading tracking-tight text-white">
              Public <span className="text-[#4CC9F0]">Speaking.</span>
            </h2>
            <p className="text-sm md:text-base text-[#B5B5B5] mt-3 max-w-2xl font-light">
              Keynotes, panels, and university lectures bridging North African culture and modern storytelling in America.
            </p>
          </div>

          <a
            href="#contact"
            className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 hover:bg-[#E63946] text-white font-semibold text-sm border border-white/10 hover:border-[#E63946] transition-all duration-300 w-fit"
          >
            <Mic className="w-4 h-4 text-[#E63946] group-hover:text-white transition-colors" />
            <span>Book for Keynotes & Panels</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Magazine Editorial Layout */}
        {speeches.length === 0 ? (
          <div className="text-center py-16 glass-panel rounded-3xl border border-white/10">
            <Mic className="w-10 h-10 text-[#4CC9F0] mx-auto mb-3 opacity-70" />
            <p className="text-white font-heading font-bold text-lg">Upcoming Keynotes</p>
            <p className="text-sm text-[#808080] mt-1">
              New conference talks and panels will be published soon.
            </p>
          </div>
        ) : (
        <div className="space-y-12">
          {speeches.map((speech, idx) => (
            <motion.div
              key={speech.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              onClick={() => onWatchSpeech(speech)}
              className="group cursor-pointer glass-card rounded-3xl overflow-hidden border border-white/10 hover:border-[#4CC9F0]/50 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 lg:p-8 items-center"
            >
              {/* Large Landscape Thumbnail (Left 7 cols) */}
              <div className="lg:col-span-7 relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0a0a0a]">
                <Image
                  src={speech.thumbnailUrl}
                  alt={speech.title}
                  fill
                  unoptimized={!isOptimizableImageSrc(speech.thumbnailUrl)}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700 contrast-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-70 group-hover:opacity-40 transition-opacity" />

                {/* Event Tag Overlay */}
                <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-black/80 border border-white/10 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4CC9F0]">
                  <Mic className="w-3.5 h-3.5 text-[#E63946]" />
                  <span>{speech.event}</span>
                </div>

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-[#E63946]/90 text-white flex items-center justify-center shadow-[0_0_25px_#E63946] scale-90 opacity-90 group-hover:scale-110 group-hover:opacity-100 transition-all duration-300">
                    <Play className="w-7 h-7 fill-white translate-x-0.5" />
                  </div>
                </div>
              </div>

              {/* Editorial Details (Right 5 cols) */}
              <div className="lg:col-span-5 flex flex-col justify-between h-full py-2">
                <div>
                  <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-[#808080] font-mono mb-4">
                    <span className="flex items-center gap-1.5 text-white font-medium">
                      <Calendar className="w-4 h-4 text-[#E63946]" />
                      {speech.date}
                    </span>
                    <span className="flex items-center gap-1.5 text-[#B5B5B5]">
                      <MapPin className="w-4 h-4 text-[#4CC9F0]" />
                      {speech.location}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold font-heading text-white group-hover:text-[#4CC9F0] transition-colors leading-tight mb-4">
                    {speech.title}
                  </h3>

                  <p className="text-base text-[#B5B5B5] font-light leading-relaxed line-clamp-3">
                    {speech.description}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B1B1B] group-hover:bg-[#E63946] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-300 shadow-md">
                    <span>Watch Keynote</span>
                    <Play className="w-3.5 h-3.5 fill-white" />
                  </span>

                  <span className="text-xs text-[#808080] font-mono group-hover:text-white transition-colors">
                    Full Video Available →
                  </span>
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
