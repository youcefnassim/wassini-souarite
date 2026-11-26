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

// Featured Highlights starts empty and is populated from documents marked as Featured in /admin
export const HIGHLIGHTS_DATA: VideoItem[] = [];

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
