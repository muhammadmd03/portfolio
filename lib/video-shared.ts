// Types + helpers shared by server code, the homepage and the admin panel.
// Safe to import from client components (no secrets, no Node APIs).

export const VIDEO_CATEGORIES = ["podcast", "reels", "animation"] as const;
export type VideoCategory = (typeof VIDEO_CATEGORIES)[number];

export interface Video {
  id: string;
  title: string;
  youtubeUrl: string;
  category: VideoCategory;
  /** Optional one-liner shown under the title on the card */
  description?: string;
  /** ISO timestamp */
  createdAt: string;
}

export const CATEGORY_LABELS: Record<VideoCategory, string> = {
  podcast: "Podcast",
  reels: "Reels",
  animation: "Animation",
};

export const DESCRIPTION_MAX_LENGTH = 300;

export function isVideoCategory(value: unknown): value is VideoCategory {
  return typeof value === "string" && (VIDEO_CATEGORIES as readonly string[]).includes(value);
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const PATH_PREFIXES = new Set(["shorts", "embed", "live", "v", "e"]);

/**
 * Pulls the 11-character video ID out of any common YouTube link:
 *   youtube.com/watch?v=ID   youtu.be/ID   youtube.com/shorts/ID
 *   youtube.com/embed/ID     youtube.com/live/ID   m./music./nocookie hosts
 * A bare ID is accepted too. Returns null when nothing valid is found.
 */
export function extractYouTubeId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (YOUTUBE_ID.test(raw)) return raw;

  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, "");
  let candidate: string | undefined;

  if (host === "youtu.be") {
    candidate = url.pathname.split("/")[1];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    candidate = url.searchParams.get("v") ?? undefined;
    if (!candidate) {
      const [, prefix, id] = url.pathname.split("/");
      if (prefix && PATH_PREFIXES.has(prefix)) candidate = id;
    }
  }

  return candidate && YOUTUBE_ID.test(candidate) ? candidate : null;
}
