import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { videoErrorResponse } from "@/lib/api-errors";
import { addVideo, listVideos } from "@/lib/videos";
import { isVideoCategory } from "@/lib/video-shared";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  try {
    return NextResponse.json({ videos: await listVideos() });
  } catch (err) {
    return videoErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  if (!body || !isVideoCategory(body.category)) {
    return NextResponse.json({ error: "Pick a category." }, { status: 400 });
  }

  try {
    const videos = await addVideo({
      title: body.title,
      youtubeUrl: body.youtubeUrl,
      category: body.category,
      description: body.description,
    });
    return NextResponse.json({ videos }, { status: 201 });
  } catch (err) {
    return videoErrorResponse(err);
  }
}
