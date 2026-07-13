import { z } from "zod";
export const PlatformSchema = z.enum([
  "twitter",
  "instagram",
  "facebook",
  "linkedin",
  "tiktok",
  "youtube",
  "pinterest",
  "reddit",
  "bluesky",
  "threads",
  "google_business",
]);