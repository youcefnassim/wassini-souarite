"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Video, Award, Globe, Users, CheckCircle2 } from "lucide-react";

const STATS = [
  {
    icon: Video,
    value: "300+",
    label: "Videos Produced",
    desc: "Cinematic documentaries & daily vlogs",
    color: "#E63946",
  },
  {
    icon: Users,
    value: "Millions",
    label: "Of Global Views",
    desc: "Engaged community across USA & Algeria",
    color: "#4CC9F0",
  },
  {
    icon: Award,
    value: "Public Speaker",
    label: "Keynotes & Panels",
    desc: "Universities, summits & cultural forums",
    color: "#E63946",
  },
  {
    icon: Globe,
    value: "US Lifestyle",
    label: "Authentic Creator",
    desc: "Bridging North African & American culture",
    color: "#4CC9F0",
  },
] as const;

export default function About() {
  return (
    <section id="about" className="py-16 md:py-24 px-4 sm:px-6 md:px-12 relative overflow-hidden">
      {/* Lightweight Radial Glows (no expensive GPU blur filters) */}
      <div
        aria-hidden="true"
        className="absolute top-1/4 -left-40 w-[420px] h-[420px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(230,57,70,0.12) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 -right-40 w-[420px] h-[420px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(76,201,240,0.12) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 md:mb-16"
        >
          <span className="text-[#E63946] font-mono text-xs md:text-sm uppercase tracking-widest font-semibold block mb-2">
            {"// Behind the Camera"}
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold font-heading tracking-tight text-white">
            The Journey Behind the <span className="text-[#E63946]">Lens.</span>
          </h2>
        </motion.div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Left Column: Professional Portrait Card */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="lg:col-span-5 relative group"
          >
            <div className="relative z-10 rounded-3xl overflow-hidden glass-panel p-2 shadow-2xl border border-white/10 group-hover:border-[#E63946]/40 transition-all duration-500">
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-[#111111]">
                <Image
                  src="/profile.jpg"
                  alt="Wassini Souarite Portrait in New York City"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  quality={82}
                  className="object-cover object-center contrast-105 group-hover:scale-105 transition-transform duration-700"
                />

                {/* Gradient Overlay for Editorial Feel */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-transparent to-transparent opacity-80" />

                {/* Live Badge on Image */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-black/65 backdrop-blur-md border border-white/10 flex items-center justify-between">
                  <div>
                    <h3 className="font-heading font-bold text-white text-lg">Wassini Souarite</h3>
                    <p className="text-xs text-[#4CC9F0] font-mono">Based in USA • From Algiers</p>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E63946]/20 border border-[#E63946]/40 text-[#E63946] text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-[#E63946] animate-pulse" />
                    <span>Active</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Backplate Glow */}
            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-3xl opacity-25 group-hover:opacity-45 transition-opacity -z-10"
              style={{
                background:
                  "radial-gradient(circle at center, rgba(230,57,70,0.45), rgba(76,201,240,0.3) 60%, transparent 80%)",
              }}
            />
          </motion.div>

          {/* Right Column: Biography & Vision */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <div className="space-y-6 text-base sm:text-lg md:text-xl text-[#B5B5B5] font-light leading-relaxed">
              <p className="text-xl sm:text-2xl text-white font-normal leading-snug">
                &ldquo;My name is{" "}
                <span className="text-white font-bold underline decoration-[#E63946] decoration-2 underline-offset-4">
                  Wassini Souarite
                </span>
                . I moved from Algeria to the United States with a dream of discovering new opportunities, meeting inspiring people, and documenting every step of the journey.&rdquo;
              </p>

              <p>
                When I first arrived, everything was a cultural discovery—from navigating the towering skyscrapers of New York City to understanding the unspoken social dynamics of American workplaces. Instead of keeping these experiences to myself, I picked up a camera.
              </p>

              <p>
                Through my videos, I share authentic experiences, practical advice, cultural discoveries, and motivational stories to inspire others pursuing their own dreams. Whether it&apos;s a daily vlog on Manhattan streets or a keynote address at a major university, my mission is simple:{" "}
                <strong className="text-white font-medium">bridge continents through honest storytelling.</strong>
              </p>
            </div>

            {/* Core Values / Bullet Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 pt-8 border-t border-white/10">
              {[
                "Unfiltered & Authentic Vlogs",
                "Practical US Immigration Advice",
                "High-Impact Keynote Speaking",
                "Cross-Cultural Bridge Builder",
              ].map((point) => (
                <div key={point} className="flex items-center gap-3 text-sm sm:text-base text-white">
                  <CheckCircle2 className="w-5 h-5 text-[#E63946] shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Statistics Grid (2x2 on mobile/tablet, 4 cols on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mt-10 md:mt-16">
          {STATS.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="glass-card p-4 sm:p-6 rounded-2xl border border-white/10 relative group"
              >
                <div
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-3 sm:mb-4 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${stat.color}15`, color: stat.color }}
                >
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h4
                  className="text-xl sm:text-3xl md:text-4xl font-extrabold font-heading text-white mb-0.5 sm:mb-1 leading-tight"
                  style={{ textShadow: `0 0 15px ${stat.color}40` }}
                >
                  {stat.value}
                </h4>
                <p className="font-semibold text-white text-xs sm:text-base mb-0.5 sm:mb-1">{stat.label}</p>
                <p className="text-[11px] sm:text-sm text-[#808080] leading-snug">{stat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
