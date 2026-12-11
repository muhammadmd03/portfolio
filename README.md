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

### Add / remove videos (admin panel)

Videos are no longer in code. Go to **/admin**, log in with your admin password, and:

- paste any YouTube link (`watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`), add a title, pick **Podcast**, **Reels** or **Animation** → **Add video**
- use ↑ / ↓ to reorder within a category, **Delete** to remove

Changes appear on the homepage immediately. Videos are stored in Upstash Redis; the first time the site reads the database it seeds it with the original four videos.

Required environment variables (see `.env.example`): `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`. Without the Redis variables (e.g. plain `npm run dev`), the homepage shows the four seed videos and the admin panel reports that storage is not configured.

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
