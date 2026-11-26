"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Sparkles } from "lucide-react";
import { VideoItem } from "../types";

interface HeroProps {
  onWatchVideo: (video: VideoItem) => void;
  latestVideo?: VideoItem;
}

export default function Hero({ onWatchVideo, latestVideo }: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Cinematic Particle Background Animation (paused when off-screen or tab hidden, zero shadowBlur)
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animationFrameId: number | null = null;
    let isVisible = true;
    let width = 0;
    let height = 0;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.2 + 0.6,
      speedX: (Math.random() - 0.5) * 0.35,
      speedY: (Math.random() - 0.5) * 0.35 - 0.15,
      opacity: Math.random() * 0.45 + 0.2,
      color: Math.random() > 0.7 ? "#E63946" : Math.random() > 0.5 ? "#4CC9F0" : "#FFFFFF",
    }));

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      const time = performance.now() * 0.001;
      const gradient = ctx.createRadialGradient(
        width * 0.5 + (animate ? Math.sin(time) * 80 : 0),
        height * 0.4 + (animate ? Math.cos(time) * 60 : 0),
        50,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.7
      );
      gradient.addColorStop(0, "rgba(230, 57, 70, 0.07)");
      gradient.addColorStop(0.5, "rgba(76, 201, 240, 0.04)");
      gradient.addColorStop(1, "rgba(7, 7, 7, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      for (const p of particles) {
        if (animate) {
          p.x += p.speedX;
          p.y += p.speedY;
          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        const pulseAlpha = p.opacity * (0.65 + Math.sin(time * 2 + p.x) * 0.35);
        ctx.fillStyle = p.color;

        // Cheap soft halo instead of expensive per-particle shadowBlur
        ctx.globalAlpha = pulseAlpha * 0.22;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = pulseAlpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const render = () => {
      if (!isVisible || document.hidden) {
        animationFrameId = null;
        return;
      }
      drawFrame(true);
      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (prefersReducedMotion) {
        drawFrame(false);
        return;
      }
      if (animationFrameId === null && isVisible && !document.hidden) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const stopLoop = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(section);

    const handleVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeCanvas();
        if (prefersReducedMotion) drawFrame(false);
      }, 150);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    startLoop();

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      if (resizeTimer) clearTimeout(resizeTimer);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-20 pb-8 sm:pt-24 sm:pb-12"
    >
      {/* Interactive Canvas Overlay (Particle lights & fog) */}
      <canvas ref={canvasRef} className="absolute inset-0 z-[1] pointer-events-none" />

      {/* Dark Cinematic Vignette & Gradients */}
      <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#070707] via-[#070707]/60 to-[#070707]/80 pointer-events-none" />
      <div className="absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#070707]/40 to-[#070707] pointer-events-none" />

      {/* Main Content */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-6 md:px-12 text-center py-6 sm:py-12 flex flex-col items-center">
        {/* Creator Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/5 backdrop-blur-md border border-white/10 mb-5 sm:mb-6 shadow-2xl hover:border-[#E63946]/50 transition-all cursor-default"
        >
          <span className="w-2 h-2 rounded-full bg-[#E63946] animate-pulse" />
          <span className="text-[11px] sm:text-xs md:text-sm font-medium tracking-wide uppercase text-[#B5B5B5]">
            Algerian Creator • Storyteller • Speaker
          </span>
        </motion.div>

        {/* Big Bold Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight font-heading text-white max-w-5xl leading-[1.08] mb-5 sm:mb-8"
        >
          Living the{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-[#B5B5B5]">
            American Dream.
          </span>{" "}
          <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-[#E63946] via-[#FF6B6B] to-[#4CC9F0] text-glow-red">
            One Story at a Time.
          </span>
        </motion.h1>

        {/* Editorial Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2 }}
          className="text-base sm:text-lg md:text-2xl text-[#B5B5B5] max-w-3xl font-light leading-relaxed mb-8 sm:mb-10"
        >
          Documenting the authentic journey from Algeria to everyday life across the United States through cinematic documentaries, raw vlogs, and keynote speaking.
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-6 w-full sm:w-auto"
        >
          {/* Primary Action Button */}
          {latestVideo ? (
            <button
              type="button"
              onClick={() => onWatchVideo(latestVideo)}
              className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-[#E63946] hover:bg-[#d02c39] text-white font-bold text-base md:text-lg tracking-wide transition-all duration-300 shadow-[0_0_30px_rgba(230,57,70,0.5)] hover:shadow-[0_0_45px_rgba(230,57,70,0.8)] hover:scale-105 active:scale-95"
            >
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                <Play className="w-4 h-4 fill-white text-white translate-x-0.5" />
              </span>
              <span>Watch Latest Documentary</span>
            </button>
          ) : (
            <a
              href="#life-in-america"
              className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-[#E63946] hover:bg-[#d02c39] text-white font-bold text-base md:text-lg tracking-wide transition-all duration-300 shadow-[0_0_30px_rgba(230,57,70,0.5)] hover:shadow-[0_0_45px_rgba(230,57,70,0.8)] hover:scale-105 active:scale-95"
            >
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                <Play className="w-4 h-4 fill-white text-white translate-x-0.5" />
              </span>
              <span>Explore Documentaries</span>
            </a>
          )}

          {/* Secondary Action Button */}
          <a
            href="#contact"
            className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full glass-panel hover:bg-white/10 text-white font-semibold text-base md:text-lg tracking-wide border border-white/15 hover:border-white/30 transition-all duration-300 shadow-xl hover:scale-105 active:scale-95"
          >
            <Sparkles className="w-5 h-5 text-[#4CC9F0] group-hover:rotate-12 transition-transform shrink-0" />
            <span>Book Me for Events</span>
          </a>
        </motion.div>

        {/* Video Info Banner (Netflix style preview badge) */}
        {latestVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.6 }}
            className="mt-8 sm:mt-12 flex items-center gap-4 px-6 py-3 rounded-2xl bg-black/50 backdrop-blur-md border border-white/10 text-xs md:text-sm text-[#B5B5B5]"
          >
            <span className="flex h-2 w-2 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4CC9F0] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4CC9F0]"></span>
            </span>
            <span className="font-semibold text-white shrink-0">Latest Feature:</span>
            <span className="truncate max-w-[200px] sm:max-w-md">{latestVideo.title}</span>
            <span className="hidden sm:inline-block text-[#808080] shrink-0">| {latestVideo.duration}</span>
          </motion.div>
        )}

        {/* Animated Mouse Scrolling Indicator (in flow so it never overlaps buttons) */}
        <motion.a
          href="#about"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-10 sm:mt-12 inline-flex flex-col items-center gap-2 group text-[#B5B5B5] hover:text-white transition-colors"
          aria-label="Scroll down to About section"
        >
          <span className="text-[10px] uppercase tracking-widest font-mono opacity-60 group-hover:opacity-100 transition-opacity">
            Scroll to Explore
          </span>
          <div className="w-6 h-10 rounded-full border-2 border-white/20 group-hover:border-[#E63946] flex items-start justify-center p-1.5 transition-colors">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="w-1.5 h-2.5 rounded-full bg-[#E63946] shadow-[0_0_8px_#E63946]"
            />
          </div>
        </motion.a>
      </div>
    </section>
  );
}
