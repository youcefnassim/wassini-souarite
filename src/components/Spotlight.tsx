"use client";

import React, { useEffect, useRef } from "react";

export default function Spotlight() {
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = spotlightRef.current;
    if (!el) return;

    // Skip on touch/coarse-pointer devices or reduced motion
    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!supportsHover || prefersReducedMotion) return;

    let rafId: number | null = null;
    let targetX = -1000;
    let targetY = -1000;

    const updatePosition = () => {
      rafId = null;
      el.style.setProperty("--mx", `${targetX}px`);
      el.style.setProperty("--my", `${targetY}px`);
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(updatePosition);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={spotlightRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 hidden lg:block overflow-hidden"
      style={{
        background:
          "radial-gradient(600px circle at var(--mx, -1000px) var(--my, -1000px), rgba(230, 57, 70, 0.08), transparent 80%), radial-gradient(350px circle at var(--mx, -1000px) var(--my, -1000px), rgba(76, 201, 240, 0.05), transparent 70%)",
      }}
    />
  );
}
