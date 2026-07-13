// lib/constants/platforms.ts
export const PLATFORMS = [
  "twitter", "linkedin", "instagram", "facebook", "tiktok", "youtube",
  "threads", "pinterest", "reddit", "bluesky", "telegram",
  "google_business", "snapchat", "discord", "whatsapp",
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_ICONS: Record<Platform, string> = {
  twitter: "𝕏",
  instagram: "📷",
  linkedin: "in",
  threads: "🧵",
  bluesky: "🦋",
  facebook: "f",
  tiktok: "🎵",
  youtube: "▶",
  pinterest: "P",
  reddit: "r/",
  telegram: "✈",
  snapchat: "👻",
  google_business: "G",
  discord: "💬",
  whatsapp: "💬",
};