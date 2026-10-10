// =============================================================================
// VIDEO PROJECTS — Edit this file to add, remove, or update videos.
// The component reads from this array; no component code needs to change.
// =============================================================================

export type ProjectCategory = "podcast" | "reel" | "animation";
export type ProjectFormat = "16:9" | "9:16";

export interface Project {
  id: string;
  title: string;
  description: string;
  youtubeId: string;
  format: ProjectFormat;
  category: ProjectCategory;
  /** Short tool tags shown on the card */
  tools: string[];
  /** Set to true for the large featured slot (only one should be true) */
  featured?: boolean;
}

export const projects: Project[] = [
  {
    id: "podcast-intro",
    title: "Podcast Intro",
    description: "A podcast intro built around a strong hook and tight pacing.",
    youtubeId: "0tt4x5-Bjz4",
    format: "16:9",
    category: "podcast",
    tools: ["Premiere Pro", "After Effects"],
    featured: true,
  },
  {
    id: "why-nan",
    title: "Why NAN",
    description: "Talking-head reel cut for maximum retention.",
    youtubeId: "PcGmRthGDpk",
    format: "9:16",
    category: "reel",
    tools: ["Premiere Pro", "After Effects"],
  },
  {
    id: "story-of-sims",
    title: "The Story of Sims",
    description: "Story-driven reel with emotional pacing.",
    youtubeId: "STJDTPciZcA",
    format: "9:16",
    category: "reel",
    tools: ["Premiere Pro", "After Effects"],
  },
  {
    id: "ussr-pepsi",
    title: "USSR Loved Pepsi",
    description: "Documentary-style reel with sharp cuts and clear narration.",
    youtubeId: "8n8rlj0tWGA",
    format: "9:16",
    category: "reel",
    tools: ["Premiere Pro", "After Effects"],
  },
];

export type FilterValue = "all" | ProjectCategory;
