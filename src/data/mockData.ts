import { VideoItem, SpeechItem, SocialLink, VideoCategory } from "../types";

export const CATEGORIES: VideoCategory[] = [
  "Daily Vlogs",
  "Road Trips",
  "Immigration Journey",
  "American Culture",
  "Lifestyle",
  "Food",
  "Travel",
  "Public Speaking",
];

export const HIGHLIGHTS_DATA: VideoItem[] = [
  {
    id: "h1",
    title: "From Algiers to New York City: The 5-Year Documentary",
    duration: "45:20",
    category: "Immigration Journey",
    thumbnailUrl: "https://images.unsplash.com/photo-1534430480872-3498386e7856?q=80&w=1200&auto=format&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Sample interactive embed
    platform: "YouTube",
    views: "1.4M views",
    date: "Jan 2026",
    description: "An intimate, feature-length look into leaving Algiers with two suitcases and a dream, navigating the US immigration system, and building a community in the heart of Manhattan.",
    isFeatured: true,
    badge: "Most Watched",
  },
  {
    id: "h2",
    title: "Coast to Coast: Crossing America in a Vintage Mustang",
    duration: "28:15",
    category: "Road Trips",
    thumbnailUrl: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1200&auto=format&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    platform: "YouTube",
    views: "890K views",
    date: "Dec 2025",
    description: "Driving 3,000 miles from Route 66 to the California coastline, meeting everyday Americans and discovering the vast landscapes that define this continent.",
    isFeatured: true,
    badge: "Trending",
  },
  {
    id: "h3",
    title: "The Reality of American Culture vs. What Movies Show",
    duration: "18:40",
    category: "American Culture",
    thumbnailUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&auto=format&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    platform: "YouTube",
    views: "650K views",
    date: "Feb 2026",
    description: "Breaking down the biggest cultural shocks, workplace dynamics, social norms, and everyday habits that surprise newcomers when they arrive in the USA.",
    isFeatured: true,
    badge: "Editor's Pick",
  },
  {
    id: "h4",
    title: "Speaking at Harvard: Why Storytelling Bridges Continents",
    duration: "32:10",
    category: "Public Speaking",
    thumbnailUrl: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=1200&auto=format&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    platform: "YouTube",
    views: "420K views",
    date: "Nov 2025",
    description: "My keynote address on the power of digital media to dismantle cultural stereotypes and empower immigrant youth to own their narrative.",
    isFeatured: true,
    badge: "Editor's Pick",
  },
];

// Life in America starts empty and is managed dynamically from /admin
export const MASONRY_VIDEOS: VideoItem[] = [];

// Public Speaking starts empty and is managed dynamically from /admin/speeches
export const SPEECHES_DATA: SpeechItem[] = [];

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: "soc-1",
    name: "YouTube",
    url: "https://youtube.com/@wassinisouarite",
    handle: "@wassinisouarite",
    followers: "450K Subscribers",
    color: "#FF0000",
  },
  {
    id: "soc-2",
    name: "Instagram",
    url: "https://instagram.com/wassinisouarite",
    handle: "@wassinisouarite",
    followers: "320K Followers",
    color: "#E1306C",
  },
  {
    id: "soc-3",
    name: "TikTok",
    url: "https://tiktok.com/@wassinisouarite",
    handle: "@wassinisouarite",
    followers: "890K Followers",
    color: "#00F2FE",
  },
  {
    id: "soc-4",
    name: "Facebook",
    url: "https://facebook.com/wassinisouarite",
    handle: "Wassini Souarite Official",
    followers: "210K Followers",
    color: "#1877F2",
  },
  {
    id: "soc-5",
    name: "LinkedIn",
    url: "https://linkedin.com/in/wassinisouarite",
    handle: "Wassini Souarite (Creator & Speaker)",
    followers: "45K Connections",
    color: "#0A66C2",
  },
];
