"use client";

import React from "react";
import { ArrowUp, Youtube, Instagram, Facebook, Linkedin, Video } from "lucide-react";
import { SOCIAL_LINKS } from "../data/mockData";

const FOOTER_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Life in America", href: "#life-in-america" },
  { label: "Speeches", href: "#speeches" },
  { label: "Highlights", href: "#highlights" },
  { label: "Contact", href: "#contact" },
] as const;

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="border-t border-white/10 py-16 px-6 md:px-12 relative text-[#B5B5B5] bg-black/50 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10">
        {/* Brand & Copyright */}
        <div className="text-center md:text-left">
          <a href="#home" className="text-2xl font-extrabold tracking-tighter font-heading text-white inline-block mb-2">
            WASSINI <span className="text-[#E63946]">SOUARITE</span>
          </a>
          <p className="text-xs sm:text-sm text-[#808080] max-w-sm">
            Living the American Dream. One Story at a Time. Algerian Creator, Storyteller & Speaker documenting everyday life in the USA.
          </p>
          <p className="text-xs text-[#808080] font-mono mt-4">
            &copy; 2026 Wassini Souarite. All rights reserved. • Made with ❤️
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium">
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="hover:text-white transition-colors hover:underline decoration-[#E63946] decoration-2 underline-offset-4"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Back to Top & Socials */}
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((soc) => (
              <a
                key={soc.id}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#E63946] text-white flex items-center justify-center border border-white/10 transition-all duration-300 hover:scale-110"
                aria-label={`Visit Wassini Souarite on ${soc.name}`}
              >
                {soc.name === "YouTube" && <Youtube className="w-4 h-4" />}
                {soc.name === "Instagram" && <Instagram className="w-4 h-4" />}
                {soc.name === "Facebook" && <Facebook className="w-4 h-4" />}
                {soc.name === "LinkedIn" && <Linkedin className="w-4 h-4" />}
                {soc.name === "TikTok" && <Video className="w-4 h-4" />}
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="p-3 rounded-full bg-[#111111] hover:bg-[#E63946] text-white border border-white/10 transition-all duration-300 shadow-lg hover:scale-110 group focus:outline-none"
            aria-label="Back to top"
          >
            <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </footer>
  );
}
