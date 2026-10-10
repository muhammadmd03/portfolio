# Muhammad — Freelance Video Editor Portfolio

A cinematic, high-performance portfolio website built with Next.js 14, Tailwind CSS, and Framer Motion.

---

## Getting Started

```bash
# Install dependencies
npm install

# Run locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Adding Real Content

All site content lives in a single file: **`data/site-config.ts`**

You never need to touch any component file — just edit this one file.

### Add social links

Find the `social` object and paste in your URLs:

```ts
social: {
  youtube: "https://youtube.com/@yourchannel",
  instagram: "https://instagram.com/yourhandle",
  linkedin: "",   // leave as "" to hide
  twitter: "",
  behance: "",
},
```

### Add project videos

Find the `projects` array and fill in the YouTube video ID (the part after `?v=` in a YouTube URL):

```ts
{
  id: "project-1",
  title: "The Deep Work Method",
  youtubeId: "dQw4w9WgXcQ",  // ← paste your video ID here
  // ...
},
```

### Add your photo

Place your photo at `public/photo.jpg`, then update the About section component to use `next/image` pointing to `/photo.jpg`.

### Add testimonials

Find the `testimonials` array (currently `[]`) and add objects:

```ts
testimonials: [
  {
    id: "t-1",
    name: "Client Name",
    role: "Role / Company",
    quote: "Working with Muhammad transformed our YouTube channel...",
  },
],
```

The testimonials section will automatically appear once the array is non-empty.

---

## Deploying to Vercel

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo
3. No environment variables required — it builds with zero config

### Custom Domain

After deploying, go to **Project Settings → Domains** in Vercel and add your domain. No code changes needed — the site uses `metadataBase` which Vercel resolves automatically.

---

## Updating the OG Image

Replace `public/og.png` with a new 1200×630px image. WhatsApp and other platforms cache OG images, so you may need to use a link-preview debugger (e.g. [cards-dev.twitter.com](https://cards-dev.twitter.com/validator)) to force a refresh.

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Next.js 14 (App Router) | Framework |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Sora + Inter (Google Fonts) | Typography |
| @vercel/analytics | Free analytics |
