"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CATEGORY_LABELS,
  DESCRIPTION_MAX_LENGTH,
  VIDEO_CATEGORIES,
  extractYouTubeId,
  type Video,
  type VideoCategory,
} from "@/lib/video-shared";

const inputClass =
  "w-full rounded border border-border bg-surface-2 px-4 py-3 text-sm font-body text-text-primary placeholder:text-text-muted outline-none focus:border-accent/60 transition-colors";
const labelClass = "block text-xs font-body font-medium text-text-secondary mb-2";
const iconButtonClass =
  "w-8 h-8 flex items-center justify-center rounded border border-border text-text-secondary hover:border-accent/50 hover:text-accent transition-colors disabled:opacity-30 disabled:pointer-events-none";

interface Props {
  initialVideos: Video[];
  loadError: string | null;
}

export default function AdminDashboard({ initialVideos, loadError }: Props) {
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>(initialVideos);
  const [error, setError] = useState<string | null>(loadError);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null); // which action is in flight

  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<VideoCategory>("podcast");
  const previewId = extractYouTubeId(youtubeUrl);

  /** Sends a request; on success replaces the list with the server's copy. */
  async function send(action: string, url: string, init: RequestInit): Promise<boolean> {
    setBusy(action);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(url, {
        ...init,
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.refresh(); // session expired → back to the login screen
        return false;
      }
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return false;
      }
      setVideos(data.videos);
      return true;
    } catch {
      setError("Network error. Try again.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const ok = await send("add", "/api/admin/videos", {
      method: "POST",
      body: JSON.stringify({ youtubeUrl, title, category, description }),
    });
    if (ok) {
      setNotice(`Added "${title.trim()}" to ${CATEGORY_LABELS[category]}. It's live on the homepage.`);
      setYoutubeUrl("");
      setTitle("");
      setDescription("");
    }
  }

  async function handleDelete(video: Video) {
    if (!window.confirm(`Delete "${video.title}"? This can't be undone.`)) return;
    const ok = await send(`delete:${video.id}`, `/api/admin/videos/${encodeURIComponent(video.id)}`, {
      method: "DELETE",
    });
    if (ok) setNotice(`Deleted "${video.title}".`);
  }

  function handleMove(video: Video, move: "up" | "down") {
    return send(`move:${video.id}`, `/api/admin/videos/${encodeURIComponent(video.id)}`, {
      method: "PATCH",
      body: JSON.stringify({ move }),
    });
  }

  async function handleLogout() {
    setBusy("logout");
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.refresh();
  }

  return (
    <div className="container-narrow max-w-3xl">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-body font-medium tracking-widest uppercase text-accent mb-3">Admin</p>
          <h1 className="font-display font-bold text-4xl text-text-primary leading-tight">Videos.</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/#work"
            className="text-sm font-body font-medium px-4 py-2 rounded border border-border text-text-secondary hover:border-accent/40 hover:text-text-primary transition-colors"
          >
            View site
          </Link>
          <button
            onClick={handleLogout}
            disabled={busy === "logout"}
            className="text-sm font-body font-medium px-4 py-2 rounded border border-accent text-accent hover:bg-accent hover:text-black transition-all duration-300 disabled:opacity-50"
          >
            Log out
          </button>
        </div>
      </div>

      {/* Status messages */}
      {error && (
        <p className="mb-6 rounded border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-body text-red-300" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="mb-6 rounded border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-body text-accent" role="status">
          {notice}
        </p>
      )}

      {/* Add form */}
      <form onSubmit={handleAdd} className="rounded-lg border border-border bg-surface p-6 mb-12">
        <h2 className="font-display font-semibold text-xl text-text-primary mb-6">Add a video</h2>

        <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
          <div className="space-y-5">
            <div>
              <label htmlFor="video-url" className={labelClass}>YouTube link</label>
              <input
                id="video-url"
                type="text"
                inputMode="url"
                required
                placeholder="https://www.youtube.com/watch?v=…  or  /shorts/…"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className={inputClass}
              />
              {youtubeUrl.trim() && !previewId && (
                <p className="mt-2 text-xs font-body text-red-400">Can&apos;t find a YouTube video ID in that link.</p>
              )}
            </div>
            <div>
              <label htmlFor="video-title" className={labelClass}>Title</label>
              <input
                id="video-title"
                type="text"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="video-description" className={labelClass}>
                Description <span className="text-text-muted">(optional)</span>
              </label>
              <textarea
                id="video-description"
                rows={2}
                maxLength={DESCRIPTION_MAX_LENGTH}
                placeholder="One line about the edit, shown under the title"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={`${inputClass} resize-y`}
              />
            </div>
            <div>
              <label htmlFor="video-category" className={labelClass}>Category</label>
              <select
                id="video-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as VideoCategory)}
                className={inputClass}
              >
                {VIDEO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]} {c === "reels" ? "(9:16)" : "(16:9)"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live thumbnail preview */}
          <div className="sm:w-48">
            <p className={labelClass}>Preview</p>
            <div className="aspect-video rounded border border-border bg-surface-2 overflow-hidden flex items-center justify-center">
              {previewId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`https://img.youtube.com/vi/${previewId}/hqdefault.jpg`}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs font-body text-text-muted">No video yet</span>
              )}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy !== null || !previewId || !title.trim()}
          className="mt-6 px-7 py-3.5 rounded bg-accent text-black font-display font-semibold text-sm hover:bg-accent-dim transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {busy === "add" ? "Adding…" : "Add video"}
        </button>
      </form>

      {/* Lists per category */}
      <div className="space-y-12">
        {VIDEO_CATEGORIES.map((cat) => {
          const items = videos.filter((v) => v.category === cat);
          return (
            <section key={cat} aria-labelledby={`admin-${cat}`}>
              <h2
                id={`admin-${cat}`}
                className="text-xs font-body font-medium tracking-widest uppercase text-text-muted mb-4"
              >
                {CATEGORY_LABELS[cat]} <span className="text-text-muted/70">({items.length})</span>
              </h2>
              {items.length === 0 ? (
                <p className="text-sm font-body text-text-muted rounded border border-dashed border-border px-4 py-6 text-center">
                  No videos in this category yet.
                </p>
              ) : (
                <ol className="space-y-3">
                  {items.map((video, i) => {
                    const ytId = extractYouTubeId(video.youtubeUrl);
                    const rowBusy = busy !== null;
                    return (
                      <li
                        key={video.id}
                        className="flex items-center gap-4 rounded-lg border border-border bg-surface p-3"
                      >
                        <span className="w-5 text-center text-xs font-body text-text-muted">{i + 1}</span>
                        <div className="hidden sm:block w-24 aspect-video flex-shrink-0 rounded overflow-hidden bg-surface-2">
                          {ytId && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display font-semibold text-sm text-text-primary truncate">{video.title}</p>
                          {video.description && (
                            <p className="text-xs font-body text-text-secondary truncate">{video.description}</p>
                          )}
                          <a
                            href={video.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-xs font-body text-text-muted hover:text-accent truncate"
                          >
                            {video.youtubeUrl}
                          </a>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMove(video, "up")}
                            disabled={rowBusy || i === 0}
                            aria-label={`Move "${video.title}" up`}
                            className={iconButtonClass}
                          >
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                              <path d="M3 9L7 5L11 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMove(video, "down")}
                            disabled={rowBusy || i === items.length - 1}
                            aria-label={`Move "${video.title}" down`}
                            className={iconButtonClass}
                          >
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                              <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(video)}
                            disabled={rowBusy}
                            className="ml-1 h-8 px-3 rounded border border-border text-xs font-body font-medium text-text-secondary hover:border-red-500/60 hover:text-red-400 transition-colors disabled:opacity-30 disabled:pointer-events-none"
                          >
                            {busy === `delete:${video.id}` ? "…" : "Delete"}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
