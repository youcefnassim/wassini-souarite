"use client";

import React, { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Spotlight from "./Spotlight";
import Navbar from "./Navbar";
import Hero from "./Hero";
import About from "./About";
import LifeInAmerica from "./LifeInAmerica";
import Speeches from "./Speeches";
import Highlights from "./Highlights";
import Socials from "./Socials";
import Contact from "./Contact";
import Footer from "./Footer";
import { HIGHLIGHTS_DATA } from "../data/mockData";
import { VideoItem, SpeechItem } from "../types";

const VideoModal = dynamic(() => import("./VideoModal"), { ssr: false });

interface PortfolioShellProps {
  liveDocuments: VideoItem[];
  liveSpeeches: SpeechItem[];
}

export default function PortfolioShell({
  liveDocuments,
  liveSpeeches,
}: PortfolioShellProps) {
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [hasOpenedModal, setHasOpenedModal] = useState(false);

  const featuredVideos = useMemo(() => {
    const pinned = liveDocuments.filter((doc) => doc.isFeatured);
    return pinned.length > 0 ? pinned : HIGHLIGHTS_DATA;
  }, [liveDocuments]);

  const heroVideo = useMemo(() => {
    return featuredVideos[0] ?? liveDocuments[0] ?? HIGHLIGHTS_DATA[0];
  }, [featuredVideos, liveDocuments]);

  const allVideos = useMemo(() => {
    const seen = new Set<string>();
    const merged: VideoItem[] = [];
    for (const item of [...liveDocuments, ...featuredVideos]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    return merged;
  }, [liveDocuments, featuredVideos]);

  const openVideo = useCallback((video: VideoItem) => {
    setHasOpenedModal(true);
    setActiveVideo(video);
  }, []);

  const handleWatchSpeech = useCallback(
    (speech: SpeechItem) => {
      openVideo({
        id: speech.id,
        title: speech.title,
        duration: "Keynote Speech",
        category: "Public Speaking",
        thumbnailUrl: speech.thumbnailUrl,
        videoUrl: speech.videoUrl,
        platform: speech.platform,
        views: "Keynote Event",
        date: speech.date,
        description: speech.description,
      });
    },
    [openVideo]
  );

  const handleOpenSearch = useCallback(() => {
    const section = document.getElementById("life-in-america");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        const input = section.querySelector<HTMLInputElement>("input[type='search']");
        input?.focus();
      }, 450);
    }
  }, []);

  return (
    <main className="relative min-h-screen text-white selection:bg-[#E63946] selection:text-white">
      {/* Interactive Desktop Spotlight Effect */}
      <Spotlight />

      {/* Sticky Glassmorphism Navbar */}
      <Navbar onOpenSearch={handleOpenSearch} />

      {/* Fullscreen Cinematic Hero */}
      <Hero onWatchVideo={openVideo} latestVideo={heroVideo} />

      {/* Editorial About Section & Statistics */}
      <About />

      {/* Life in America Video Archive – live data from /admin */}
      <LifeInAmerica videos={liveDocuments} onWatchVideo={openVideo} />

      {/* Magazine Editorial Speeches Section */}
      <Speeches speeches={liveSpeeches} onWatchSpeech={handleWatchSpeech} />

      {/* Featured Highlights Carousel */}
      <Highlights videos={featuredVideos} onWatchVideo={openVideo} />

      {/* Social Community */}
      <Socials />

      {/* Direct Inquiries Contact Card & Form */}
      <Contact />

      {/* Minimalist Footer */}
      <Footer />

      {/* Lazy-loaded Video Player Modal */}
      {hasOpenedModal && (
        <VideoModal
          video={activeVideo}
          allVideos={allVideos}
          onClose={() => setActiveVideo(null)}
          onSelectVideo={openVideo}
        />
      )}
    </main>
  );
}
