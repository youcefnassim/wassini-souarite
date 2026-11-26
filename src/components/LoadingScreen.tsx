"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LoadingScreen() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2200); // 2.2 seconds cinematic loading
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070707] text-white"
        >
          {/* Animated Background Glow */}
          <div className="absolute inset-0 bg-radial-gradient opacity-30 pointer-events-none" />

          {/* Logo Animation */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center relative z-10"
          >
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter font-heading text-white text-glow-red">
              AMERICAN<span className="text-[#E63946]">ADZ</span>
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-sm md:text-base text-[#B5B5B5] tracking-widest uppercase mt-2 font-light"
            >
              Algerian Creator • Storyteller • Speaker
            </motion.p>
          </motion.div>

          {/* Cinematic Progress Bar */}
          <div className="w-48 md:w-64 h-1 bg-white/10 rounded-full overflow-hidden mt-8 relative z-10">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 1.8, ease: "easeInOut" }}
              className="h-full bg-gradient-to-r from-[#E63946] to-[#4CC9F0] rounded-full shadow-[0_0_15px_#E63946]"
            />
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 0.8 }}
            className="text-xs text-[#808080] mt-4 uppercase tracking-widest font-mono"
          >
            Loading Cinematic Experience...
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
