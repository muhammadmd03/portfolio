import type { Metadata } from "next";
import { authConfigError, isAuthenticated } from "@/lib/auth";
import { listVideos } from "@/lib/videos";
import type { Video } from "@/lib/video-shared";
import LoginForm from "@/components/admin/LoginForm";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await isAuthenticated())) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 py-16">
        <LoginForm configError={authConfigError()} />
      </main>
    );
  }

  let videos: Video[] = [];
  let loadError: string | null = null;
  try {
    videos = await listVideos();
  } catch (err) {
    console.error("[admin] Failed to load videos", err);
    loadError = err instanceof Error ? err.message : "Could not load videos.";
  }

  return (
    <main className="min-h-screen py-16">
      <AdminDashboard initialVideos={videos} loadError={loadError} />
    </main>
  );
}
