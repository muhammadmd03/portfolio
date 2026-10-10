// =============================================================================
// SITE CONFIGURATION — Edit this file to update all site content.
// =============================================================================
// Social links: leave as "" to hide them entirely from the UI.
// Testimonials: leave as [] to hide the entire testimonials section.
// photo: leave as "" to show the animated waveform placeholder.
//        Set to "/photo.jpg" (drop file into /public) to use a real photo.
// =============================================================================

export const siteConfig = {
  // ---------------------------------------------------------------------------
  // Personal Info
  // ---------------------------------------------------------------------------
  name: "Muhammad",
  title: "Video Editor — Storytelling & Pacing",
  titleShort: "Video Editor | Storytelling & Pacing",
  location: "Bangladesh",
  locationNote: "Remote — works with clients worldwide",
  tagline: "Stories that keep you watching.",
  taglineSecond: "Paced frame by frame.",
  heroSubline: "Podcast intros · Reels · Character animation · 2.5D parallax",
  bio: "I edit to control attention. A good cut isn't about effects — it's about when to hold, when to cut, and when to let a moment breathe. I work in Premiere Pro and After Effects, building character animation, 2.5D parallax scenes, and clean podcast and talking-head edits. Two years in and pacing is still what I think about most.",
  yearsExperience: 2,
  featuredProjects: 4,

  // ---------------------------------------------------------------------------
  // Profile Photo
  // One config value — set to "" for the animated placeholder,
  // or "/photo.jpg" once you drop a photo into /public.
  // ---------------------------------------------------------------------------
  photo: "" as string,

  // ---------------------------------------------------------------------------
  // "Works best with" list
  // ---------------------------------------------------------------------------
  worksWellWith: [
    "Podcast hosts who want a sharp, watchable intro and clean cuts",
    "Creators making story-driven reels and shorts",
    "Brands that need character animation or explainer-style visuals",
    "Anyone who cares about retention, not just aesthetics",
  ],

  // ---------------------------------------------------------------------------
  // "How I Edit" cards (was: Signature Style / Techniques)
  // ---------------------------------------------------------------------------
  editingApproach: [
    {
      id: "story-first",
      label: "01",
      title: "Story first",
      description:
        "Find the hook and the arc before touching effects. Structure is what makes a viewer stay.",
    },
    {
      id: "pacing",
      label: "02",
      title: "Pacing",
      description:
        "Cut on emotion and rhythm. Remove dead air. Let key lines land. Silence is an edit too.",
    },
    {
      id: "motion-with-reason",
      label: "03",
      title: "Motion with a reason",
      description:
        "Animation, parallax, and graphics only where they support the story — never for decoration.",
    },
  ],

  // ---------------------------------------------------------------------------
  // Skills / progress bars
  // ---------------------------------------------------------------------------
  skills: [
    { name: "Adobe Premiere Pro", level: 90 },
    { name: "Adobe After Effects", level: 90 },
    { name: "Audacity", level: 75 },
    { name: "Adobe Photoshop", level: 75 },
  ],

  capabilityTags: [
    "Character animation",
    "2.5D parallax",
    "Motion graphics",
    "Podcast editing",
    "Audio cleanup",
  ],

  // ---------------------------------------------------------------------------
  // Contact
  // ---------------------------------------------------------------------------
  contact: {
    whatsapp: "https://wa.me/8801884811080",
    email: "muhammadmd0303@gmail.com",
  },

  // ---------------------------------------------------------------------------
  // Social Links — set to "" to hide the icon entirely
  // ---------------------------------------------------------------------------
  social: {
    youtube: "",
    instagram: "",
    linkedin: "",
    twitter: "",
    behance: "",
  },

  // ---------------------------------------------------------------------------
  // Testimonials — leave as [] to hide the section entirely
  // ---------------------------------------------------------------------------
  testimonials: [] as Array<{
    id: string;
    name: string;
    role: string;
    quote: string;
    avatar?: string;
  }>,

  // ---------------------------------------------------------------------------
  // SEO / Metadata
  // ---------------------------------------------------------------------------
  seo: {
    description:
      "Muhammad is a freelance video editor from Bangladesh specialising in storytelling, pacing, podcast intros, short-form reels, character animation, and 2.5D parallax. Available for remote work.",
    keywords: [
      "video editor",
      "storytelling",
      "pacing",
      "podcast editor",
      "reel editor",
      "character animation",
      "2.5D parallax",
      "motion graphics",
      "After Effects",
      "Premiere Pro",
      "freelance video editor Bangladesh",
      "remote video editor",
    ],
  },
} as const;

export type EditingApproachCard = (typeof siteConfig.editingApproach)[number];
export type Skill = (typeof siteConfig.skills)[number];
