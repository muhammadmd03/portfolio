// Server-only video storage. All videos live in ONE Redis key as an ordered
// JSON array — array order is display order within each category.

import { randomUUID } from "crypto";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { getRedis } from "@/lib/redis";
import {
  DESCRIPTION_MAX_LENGTH,
  extractYouTubeId,
  type Video,
  type VideoCategory,
} from "@/lib/video-shared";

const VIDEOS_KEY = "portfolio:videos";
const VIDEOS_TAG = "videos";

// The four videos that were hardcoded before the admin panel existed.
// Written to Redis exactly once (SET NX), the first time the key is missing.
export const SEED_VIDEOS: Video[] = [
  {
    id: "podcast-intro",
    title: "Podcast Intro",
    description: "A podcast intro built around a strong hook and tight pacing.",
    youtubeUrl: "https://www.youtube.com/watch?v=0tt4x5-Bjz4",
    category: "podcast",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "why-nan",
    title: "Why NAN",
    description: "Talking-head reel cut for maximum retention.",
    youtubeUrl: "https://www.youtube.com/shorts/PcGmRthGDpk",
    category: "reels",
    createdAt: "2026-01-01T00:00:01.000Z",
  },
  {
    id: "story-of-sims",
    title: "The Story of Sims",
    description: "Story-driven reel with emotional pacing.",
    youtubeUrl: "https://www.youtube.com/shorts/STJDTPciZcA",
    category: "reels",
    createdAt: "2026-01-01T00:00:02.000Z",
  },
  {
    id: "ussr-pepsi",
    title: "USSR Loved Pepsi",
    description: "Documentary-style reel with sharp cuts and clear narration.",
    youtubeUrl: "https://www.youtube.com/shorts/8n8rlj0tWGA",
    category: "reels",
    createdAt: "2026-01-01T00:00:03.000Z",
  },
];

export class StorageNotConfiguredError extends Error {
  constructor() {
    super("Video storage is not configured. Set KV_REST_API_URL and KV_REST_API_TOKEN.");
  }
}

export class VideoInputError extends Error {}

function requireRedis() {
  const redis = getRedis();
  if (!redis) throw new StorageNotConfiguredError();
  return redis;
}

async function readVideos(): Promise<Video[]> {
  const redis = requireRedis();
  const stored = await redis.get<Video[]>(VIDEOS_KEY);
  if (Array.isArray(stored)) return stored;

  // First run: seed. NX means this can never overwrite existing data, and an
  // emptied list is stored as [] so it is never re-seeded.
  await redis.set(VIDEOS_KEY, SEED_VIDEOS, { nx: true });
  return (await redis.get<Video[]>(VIDEOS_KEY)) ?? SEED_VIDEOS;
}

async function writeVideos(videos: Video[]) {
  await requireRedis().set(VIDEOS_KEY, videos);
  revalidateTag(VIDEOS_TAG);
  revalidatePath("/");
}

// ─── Public (homepage) ───────────────────────────────────────────────────────

const getCachedVideos = unstable_cache(readVideos, ["portfolio-videos"], {
  tags: [VIDEOS_TAG],
});

/** Cached read for the homepage; invalidated whenever the admin changes something. */
export async function getPublicVideos(): Promise<Video[]> {
  if (!getRedis()) return SEED_VIDEOS; // local dev without Redis
  try {
    return await getCachedVideos();
  } catch (err) {
    console.error("[videos] Failed to read from Redis, showing seed videos", err);
    return SEED_VIDEOS;
  }
}

// ─── Admin ───────────────────────────────────────────────────────────────────

/** Uncached read for the admin panel. */
export function listVideos(): Promise<Video[]> {
  return readVideos();
}

export async function addVideo(input: {
  title: unknown;
  youtubeUrl: unknown;
  category: VideoCategory;
  description?: unknown;
}): Promise<Video[]> {
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const youtubeUrl = typeof input.youtubeUrl === "string" ? input.youtubeUrl.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";

  if (!title) throw new VideoInputError("Title is required.");
  if (title.length > 200) throw new VideoInputError("Title must be 200 characters or fewer.");
  if (youtubeUrl.length > 500 || !extractYouTubeId(youtubeUrl)) {
    throw new VideoInputError("That doesn't look like a valid YouTube link.");
  }
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    throw new VideoInputError(`Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.`);
  }

  const videos = await readVideos();
  const next: Video[] = [
    ...videos,
    {
      id: randomUUID(),
      title,
      youtubeUrl,
      category: input.category,
      ...(description ? { description } : {}),
      createdAt: new Date().toISOString(),
    },
  ];
  await writeVideos(next);
  return next;
}

/** Returns the new list, or null if no video has that id. */
export async function deleteVideo(id: string): Promise<Video[] | null> {
  const videos = await readVideos();
  const next = videos.filter((v) => v.id !== id);
  if (next.length === videos.length) return null;
  await writeVideos(next);
  return next;
}

/**
 * Moves a video one step up/down *within its own category*: swaps it with the
 * nearest video of the same category. Returns null if no video has that id.
 */
export async function moveVideo(id: string, direction: "up" | "down"): Promise<Video[] | null> {
  const videos = await readVideos();
  const from = videos.findIndex((v) => v.id === id);
  if (from === -1) return null;

  const step = direction === "up" ? -1 : 1;
  let to = from + step;
  while (to >= 0 && to < videos.length && videos[to].category !== videos[from].category) {
    to += step;
  }
  if (to < 0 || to >= videos.length) return videos; // already first/last

  const next = [...videos];
  [next[from], next[to]] = [next[to], next[from]];
  await writeVideos(next);
  return next;
}
