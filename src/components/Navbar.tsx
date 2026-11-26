"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Search, Sparkles } from "lucide-react";

interface NavbarProps {
  onOpenSearch?: () => void;
}

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Life in America", href: "#life-in-america" },
  { label: "Speeches", href: "#speeches" },
  { label: "Highlights", href: "#highlights" },
  { label: "Contact", href: "#contact" },
] as const;

export default function Navbar({ onOpenSearch }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 40;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Track active section with IntersectionObserver (avoids layout thrashing on scroll)
    const sectionIds = NAV_ITEMS.map((item) => item.href.substring(1));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "glass-nav py-3 shadow-[0_4px_30px_rgba(0,0,0,0.8)]"
            : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
          {/* Logo */}
          <a
            href="#home"
            className="group flex items-center gap-2 text-xl md:text-2xl font-extrabold tracking-tighter font-heading text-white focus:outline-none"
          >
            <span className="group-hover:text-glow-red transition-all duration-300">
              Wassini <span className="text-[#E63946]">Souarite</span>
            </span>
            <span className="w-2 h-2 rounded-full bg-[#E63946] animate-pulse inline-block shadow-[0_0_8px_#E63946]" />
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2 bg-white/5 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 shadow-inner">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.href.substring(1);
              return (
                <a
                  key={item.label}
                  href={item.href}
                  className={`relative px-4 py-1.5 text-sm font-medium transition-colors duration-300 rounded-full ${
                    isActive ? "text-white" : "text-[#B5B5B5] hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 bg-gradient-to-r from-[#E63946] to-[#E63946]/80 rounded-full -z-10 shadow-[0_0_15px_rgba(230,57,70,0.5)]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-[#B5B5B5] hover:text-white border border-white/10 transition-colors focus:outline-none"
                aria-label="Search videos"
                title="Search archive"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
            <a
              href="#contact"
              className="group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B1B1B] hover:bg-[#E63946] text-white text-sm font-semibold border border-white/10 hover:border-[#E63946] transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.5)] hover:shadow-[0_0_25px_rgba(230,57,70,0.6)]"
            >
              <Sparkles className="w-4 h-4 text-[#E63946] group-hover:text-white transition-colors" />
              <span>Book Me</span>
            </a>
          </div>

          {/* Mobile Action & Menu Buttons */}
          <div className="flex md:hidden items-center gap-2">
            {onOpenSearch && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSearch();
                }}
                className="p-2 text-white bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-colors focus:outline-none"
                aria-label="Search archive"
              >
                <Search className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 text-white bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-colors focus:outline-none"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-[#E63946]" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="fixed inset-x-0 top-0 pt-20 pb-8 px-6 bg-[#070707]/95 backdrop-blur-xl border-b border-white/10 z-30 md:hidden flex flex-col gap-4 shadow-2xl"
          >
            <nav className="flex flex-col gap-2 mt-4">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl text-lg font-heading font-medium transition-all ${
                    activeSection === item.href.substring(1)
                      ? "bg-[#E63946] text-white shadow-[0_0_15px_rgba(230,57,70,0.4)]"
                      : "text-[#B5B5B5] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E63946] to-[#E63946]/80 text-white font-semibold text-center shadow-[0_0_20px_rgba(230,57,70,0.5)]"
              >
                Book Me for Speaking
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
