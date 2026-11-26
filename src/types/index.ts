export type VideoCategory =
  | "Daily Vlogs"
  | "Road Trips"
  | "Immigration Journey"
  | "American Culture"
  | "Lifestyle"
  | "Food"
  | "Travel"
  | "Public Speaking";

export interface VideoItem {
  id: string;
  title: string;
  duration: string;
  category: VideoCategory;
  thumbnailUrl: string;
  videoUrl: string; // Embed or mp4 url
  platform: "YouTube" | "Vimeo" | "Facebook" | "HTML5";
  views: string;
  date: string;
  description: string;
  isFeatured?: boolean;
  badge?: "Most Watched" | "Trending" | "Editor's Pick";
}

export interface SpeechItem {
  id: string;
  title: string;
  event: string;
  date: string;
  location: string;
  thumbnailUrl: string;
  videoUrl: string;
  platform: "YouTube" | "Vimeo" | "Facebook" | "HTML5";
  description: string;
}

export interface SocialLink {
  id: string;
  name: "Facebook" | "Instagram" | "YouTube" | "TikTok" | "LinkedIn";
  url: string;
  handle: string;
  followers: string;
  color: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}
