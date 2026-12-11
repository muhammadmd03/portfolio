"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  CATEGORY_LABELS,
  VIDEO_CATEGORIES,
  extractYouTubeId,
  type Video,
  type VideoCategory,
} from "@/lib/video-shared";

type FilterValue = "all" | VideoCategory;

/** A video with its YouTube ID already resolved (invalid links are dropped). */
interface PlayableVideo extends Video {
  youtubeId: string;
}

// ─── Lazy YouTube facade ─────────────────────────────────────────────────────
// Shows the YouTube thumbnail + amber play button.
// Only loads the iframe after the user clicks — keeps the page fast.

function getThumbnailUrl(youtubeId: string): string {
  return `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg`;
}

function getFallbackThumbnailUrl(youtubeId: string): string {
  return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
}

interface VideoFacadeProps {
  video: PlayableVideo;
  aspectClass: string; // Tailwind aspect ratio class
}

function VideoFacade({ video, aspectClass }: VideoFacadeProps) {
  const [playing, setPlaying] = useState(false);
  const [imgSrc, setImgSrc] = useState(getThumbnailUrl(video.youtubeId));
  const imgRef = useRef<HTMLImageElement>(null);

  // Catch images that finished loading before React hydrated (onLoad missed).
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0 && img.naturalWidth <= 120) {
      setImgSrc(getFallbackThumbnailUrl(video.youtubeId));
    }
  }, [video.youtubeId]);

  if (playing) {
    return (
      <div className={`relative ${aspectClass} w-full bg-black`}>
        <iframe
          src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      className={`relative ${aspectClass} w-full bg-black overflow-hidden group/play cursor-pointer block`}
      onClick={() => setPlaying(true)}
      aria-label={`Play ${video.title}`}
    >
      {/* Thumbnail */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={imgSrc}
        alt={`Thumbnail for ${video.title}`}
        onError={() => setImgSrc(getFallbackThumbnailUrl(video.youtubeId))}
        onLoad={(e) => {
          // Videos without an HD thumbnail get YouTube's 120px grey placeholder
          // (served as a normal image, so onError never fires) — fall back.
          if (e.currentTarget.naturalWidth <= 120 && imgSrc !== getFallbackThumbnailUrl(video.youtubeId)) {
            setImgSrc(getFallbackThumbnailUrl(video.youtubeId));
          }
        }}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover/play:scale-105"
      />
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/30 group-hover/play:bg-black/20 transition-colors duration-300" />
      {/* Amber play button */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-14 h-14 rounded-full bg-accent/90 flex items-center justify-center shadow-[0_0_32px_rgba(245,166,35,0.5)] transition-all duration-300 group-hover/play:scale-110 group-hover/play:bg-accent group-hover/play:shadow-[0_0_48px_rgba(245,166,35,0.7)]">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M7 4.5L15.5 10L7 15.5V4.5Z" fill="black"/>
          </svg>
        </div>
      </div>
    </button>
  );
}

// ─── Format badge ────────────────────────────────────────────────────────────
function FormatBadge({ category }: { category: VideoCategory }) {
  return (
    <span className="text-[10px] font-body font-medium px-2 py-0.5 rounded-full border border-accent/40 text-accent">
      {category === "reels" ? "Reel 9:16" : "16:9"}
    </span>
  );
}

// ─── Wide card (16:9) — podcast + animation ──────────────────────────────────
function WideCard({
  video,
  index,
  large = false,
}: {
  video: PlayableVideo;
  index: number;
  large?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: (index % 2) * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <article
        className="rounded-lg overflow-hidden border border-border bg-surface hover:border-accent/30 transition-colors duration-500"
        aria-labelledby={`work-title-${video.id}`}
      >
        <VideoFacade video={video} aspectClass="aspect-video" />

        <div className={large ? "p-6" : "p-5"}>
          <div className="flex items-center gap-2 mb-2">
            <FormatBadge category={video.category} />
          </div>
          <h3
            id={`work-title-${video.id}`}
            className={`font-display font-semibold text-text-primary ${large ? "text-xl" : "text-base"}`}
          >
            {video.title}
          </h3>
          {video.description && (
            <p className="font-body text-sm text-text-secondary mt-1">{video.description}</p>
          )}
        </div>
      </article>
    </motion.div>
  );
}

// ─── Reel card (9:16 phone frame) ────────────────────────────────────────────
function ReelCard({ video, index }: { video: PlayableVideo; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: (index % 3) * 0.1, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <article
        className="group flex flex-col items-center"
        aria-labelledby={`work-title-${video.id}`}
      >
        {/* Phone frame */}
        <div className="relative w-full max-w-[220px] mx-auto mb-4">
          {/* Outer phone shell */}
          <div
            className="relative rounded-[24px] border-2 border-border overflow-hidden transition-all duration-500 group-hover:border-accent/50 group-hover:shadow-[0_0_24px_rgba(245,166,35,0.18)]"
            style={{ aspectRatio: "9/16" }}
          >
            {/* Notch */}
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 z-10 w-10 h-1.5 bg-border rounded-full"
              aria-hidden="true"
            />
            {/* Video */}
            <VideoFacade video={video} aspectClass="aspect-[9/16]" />
          </div>
        </div>

        {/* Card info below phone */}
        <div className="w-full max-w-[220px] mx-auto">
          <div className="flex items-center gap-2 mb-1.5">
            <FormatBadge category={video.category} />
          </div>
          <h3
            id={`work-title-${video.id}`}
            className="font-display font-semibold text-sm text-text-primary mb-1 group-hover:text-accent transition-colors duration-300"
          >
            {video.title}
          </h3>
          {video.description && (
            <p className="font-body text-xs text-text-secondary leading-relaxed">{video.description}</p>
          )}
        </div>
      </article>
    </motion.div>
  );
}

// ─── Category layouts ────────────────────────────────────────────────────────

/** Podcast: first video full width, the rest in a 2-column grid (1 col on mobile). */
function PodcastLayout({ videos }: { videos: PlayableVideo[] }) {
  const [first, ...rest] = videos;
  return (
    <div className="space-y-8">
      <WideCard video={first} index={0} large />
      {rest.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {rest.map((video, i) => (
            <WideCard key={video.id} video={video} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Reels: 3-column grid of phone frames (2 columns on mobile). */
function ReelsLayout({ videos }: { videos: PlayableVideo[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 sm:gap-x-8 gap-y-10">
      {videos.map((video, i) => (
        <ReelCard key={video.id} video={video} index={i} />
      ))}
    </div>
  );
}

/** Animation: 2-column grid of 16:9 cards (1 col on mobile). */
function AnimationLayout({ videos }: { videos: PlayableVideo[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
      {videos.map((video, i) => (
        <WideCard key={video.id} video={video} index={i} />
      ))}
    </div>
  );
}

const LAYOUTS: Record<VideoCategory, (props: { videos: PlayableVideo[] }) => JSX.Element> = {
  podcast: PodcastLayout,
  reels: ReelsLayout,
  animation: AnimationLayout,
};

// ─── Filter pills ─────────────────────────────────────────────────────────────
const filters: { label: string; value: FilterValue }[] = [
  { label: "All", value: "all" },
  ...VIDEO_CATEGORIES.map((c) => ({ label: CATEGORY_LABELS[c], value: c })),
];

const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

function countLabel(n: number): string {
  const word = NUMBER_WORDS[n] ?? String(n);
  return `${word} finished video${n === 1 ? "" : "s"}. Click to play.`;
}

// ─── Main section ─────────────────────────────────────────────────────────────
export default function SelectedWork({ videos }: { videos: Video[] }) {
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-60px" });
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const playable: PlayableVideo[] = videos.flatMap((v) => {
    const youtubeId = extractYouTubeId(v.youtubeUrl);
    return youtubeId ? [{ ...v, youtubeId }] : [];
  });

  const visibleCategories = VIDEO_CATEGORIES.filter(
    (c) => activeFilter === "all" || activeFilter === c
  )
    .map((category) => ({
      category,
      items: playable.filter((v) => v.category === category),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <section
      id="work"
      className="section-padding"
      aria-label="Selected work"
    >
      <div className="container-narrow">
        {/* Header */}
        <div ref={headerRef} className="mb-10">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={headerInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="text-xs font-body font-medium tracking-widest uppercase text-accent mb-4"
          >
            Work
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={headerInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="font-display font-bold text-4xl text-text-primary leading-tight mb-3"
          >
            Selected work.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={headerInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="font-body text-base text-text-secondary max-w-lg"
          >
            {countLabel(playable.length)}
          </motion.p>
        </div>

        {/* Filter pills */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-wrap gap-2 mb-10"
          role="group"
          aria-label="Filter videos by category"
        >
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              aria-pressed={activeFilter === f.value}
              className={`text-xs font-body font-medium px-4 py-1.5 rounded-full border transition-all duration-200 ${
                activeFilter === f.value
                  ? "border-accent text-accent bg-accent/10"
                  : "border-border text-text-secondary hover:border-accent/40 hover:text-text-primary"
              }`}
            >
              {f.label}
            </button>
          ))}
        </motion.div>

        {/* Category blocks — All shows Podcast → Reels → Animation, each with a heading */}
        <div className="space-y-16">
          {visibleCategories.map(({ category, items }) => {
            const Layout = LAYOUTS[category];
            return (
              <div key={category}>
                {activeFilter === "all" && (
                  <p className="text-xs font-body font-medium tracking-widest uppercase text-text-muted mb-6">
                    {CATEGORY_LABELS[category]}
                  </p>
                )}
                <Layout videos={items} />
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {visibleCategories.length === 0 && (
          <p className="text-sm font-body text-text-muted py-12 text-center">
            No videos in this category yet.
          </p>
        )}
      </div>
    </section>
  );
}
