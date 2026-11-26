"use client";

import React from "react";
import { motion } from "framer-motion";
import { Youtube, Instagram, Facebook, Linkedin, Video, ArrowUpRight } from "lucide-react";
import { SOCIAL_LINKS } from "../data/mockData";

export default function Socials() {
  const getIcon = (name: string) => {
    switch (name) {
      case "YouTube":
        return <Youtube className="w-8 h-8" />;
      case "Instagram":
        return <Instagram className="w-8 h-8" />;
      case "Facebook":
        return <Facebook className="w-8 h-8" />;
      case "LinkedIn":
        return <Linkedin className="w-8 h-8" />;
      default:
        return <Video className="w-8 h-8" />;
    }
  };

  return (
    <section className="py-24 px-6 md:px-12 bg-[#111111]/90 border-t border-white/10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto text-center">
        <span className="text-[#E63946] font-mono text-xs md:text-sm uppercase tracking-widest font-semibold block mb-2">
          {"// Digital Community"}
        </span>
        <h2 className="text-3xl sm:text-5xl font-extrabold font-heading tracking-tight text-white mb-4">
          Connect Across <span className="text-[#4CC9F0]">Platforms.</span>
        </h2>
        <p className="text-sm sm:text-base text-[#B5B5B5] max-w-xl mx-auto font-light mb-16">
          Join over 1.8M combined subscribers following the Wassini Souarite journey across daily stories, long-form documentaries, and live broadcasts.
        </p>

        {/* Large Icons Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {SOCIAL_LINKS.map((soc, idx) => (
            <motion.a
              key={soc.id}
              href={soc.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="group relative p-8 rounded-3xl glass-card border border-white/10 flex flex-col items-center justify-center overflow-hidden"
            >
              {/* Animated Gradient Backdrop on Hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-15 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at center, ${soc.color}, transparent 70%)`,
                }}
              />

              {/* Icon Container */}
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-lg"
                style={{
                  backgroundColor: `${soc.color}20`,
                  color: soc.color,
                  boxShadow: `0 0 20px ${soc.color}30`,
                }}
              >
                {getIcon(soc.name)}
              </div>

              <h3 className="font-heading font-bold text-white text-lg group-hover:text-white transition-colors flex items-center gap-1">
                <span>{soc.name}</span>
                <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity translate-y-1 group-hover:translate-y-0" />
              </h3>

              <p className="text-xs text-[#808080] font-mono mt-1 group-hover:text-[#B5B5B5] transition-colors">
                {soc.followers}
              </p>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
