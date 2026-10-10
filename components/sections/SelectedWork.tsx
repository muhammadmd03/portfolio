"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { projects, type Project, type FilterValue } from "@/data/projects";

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
  project: Project;
  aspectClass: string; // Tailwind aspect ratio class
}

function VideoFacade({ project, aspectClass }: VideoFacadeProps) {
  const [playing, setPlaying] = useState(false);
  const [imgSrc, setImgSrc] = useState(getThumbnailUrl(project.youtubeId));

  if (playing) {
    return (
      <div className={`relative ${aspectClass} w-full bg-black`}>
        <iframe
          src={`https://www.youtube.com/embed/${project.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={project.title}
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
      aria-label={`Play ${project.title}`}
    >
      {/* Thumbnail */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgSrc}
        alt={`Thumbnail for ${project.title}`}
        onError={() => setImgSrc(getFallbackThumbnailUrl(project.youtubeId))}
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

// ─── Tool tags ───────────────────────────────────────────────────────────────
function ToolTags({ tools }: { tools: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="list" aria-label="Tools used">
      {tools.map((tool) => (
        <span
          key={tool}
          role="listitem"
          className="text-[10px] font-body px-2 py-0.5 rounded-full border border-border text-text-muted"
        >
          {tool}
        </span>
      ))}
    </div>
  );
}

// ─── Format badge ────────────────────────────────────────────────────────────
function FormatBadge({ format }: { format: Project["format"] }) {
  return (
    <span className="text-[10px] font-body font-medium px-2 py-0.5 rounded-full border border-accent/40 text-accent">
      {format === "9:16" ? "Reel 9:16" : "16:9"}
    </span>
  );
}

// ─── Featured card (large 16:9) ───────────────────────────────────────────────
function FeaturedCard({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="mb-10"
    >
      <article
        className="rounded-lg overflow-hidden border border-border bg-surface hover:border-accent/30 transition-colors duration-500"
        aria-labelledby={`work-title-${project.id}`}
      >
        {/* Video */}
        <VideoFacade project={project} aspectClass="aspect-video" />

        {/* Info */}
        <div className="p-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <FormatBadge format={project.format} />
            </div>
            <h3
              id={`work-title-${project.id}`}
              className="font-display font-semibold text-xl text-text-primary mb-1"
            >
              {project.title}
            </h3>
            <p className="font-body text-sm text-text-secondary mb-3">
              {project.description}
            </p>
            <ToolTags tools={project.tools} />
          </div>
        </div>
      </article>
    </motion.div>
  );
}

// ─── Reel card (9:16 phone frame) ────────────────────────────────────────────
function ReelCard({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <article
        className="group flex flex-col items-center"
        aria-labelledby={`work-title-${project.id}`}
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
            <VideoFacade project={project} aspectClass="aspect-[9/16]" />
          </div>
        </div>

        {/* Card info below phone */}
        <div className="w-full max-w-[220px] mx-auto">
          <div className="flex items-center gap-2 mb-1.5">
            <FormatBadge format={project.format} />
          </div>
          <h3
            id={`work-title-${project.id}`}
            className="font-display font-semibold text-sm text-text-primary mb-1 group-hover:text-accent transition-colors duration-300"
          >
            {project.title}
          </h3>
          <p className="font-body text-xs text-text-secondary mb-2 leading-relaxed">
            {project.description}
          </p>
          <ToolTags tools={project.tools} />
        </div>
      </article>
    </motion.div>
  );
}

// ─── Filter pills ─────────────────────────────────────────────────────────────
const filters: { label: string; value: FilterValue }[] = [
  { label: "All", value: "all" },
  { label: "Podcast", value: "podcast" },
  { label: "Reels", value: "reel" },
  { label: "Animation", value: "animation" },
];

// ─── Main section ─────────────────────────────────────────────────────────────
export default function SelectedWork() {
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-60px" });
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const featured = projects.find((p) => p.featured);
  const reels = projects.filter((p) => !p.featured);

  // Apply filter
  const showFeatured =
    !featured ||
    activeFilter === "all" ||
    activeFilter === featured.category;

  const visibleReels =
    activeFilter === "all"
      ? reels
      : reels.filter((p) => p.category === activeFilter);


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
            Four finished videos. Click to play.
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

        {/* Featured 16:9 */}
        {featured && showFeatured && <FeaturedCard project={featured} />}

        {/* Reel row — 3 phone frames */}
        {visibleReels.length > 0 && (
          <>
            <p className="text-xs font-body font-medium tracking-widest uppercase text-text-muted mb-6">
              Reels
            </p>
            {/* Mobile: horizontal snap-scroll; sm+: 3-column grid */}
            <div className="flex sm:grid sm:grid-cols-3 gap-8 overflow-x-auto sm:overflow-visible pb-6 sm:pb-0 snap-x snap-mandatory sm:snap-none scroll-pl-6">
              {visibleReels.map((project, index) => (
                <div key={project.id} className="snap-start flex-shrink-0 w-[220px] sm:w-auto">
                  <ReelCard project={project} index={index} />
                </div>
              ))}
            </div>
          </>
        )}

        {/* Empty state */}
        {!showFeatured && visibleReels.length === 0 && (
          <p className="text-sm font-body text-text-muted py-12 text-center">
            No videos in this category yet.
          </p>
        )}
      </div>
    </section>
  );
}
