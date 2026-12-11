import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { videoErrorResponse } from "@/lib/api-errors";
import { deleteVideo, moveVideo } from "@/lib/videos";

type Params = { params: Promise<{ id: string }> };

const notFound = () => NextResponse.json({ error: "Video not found." }, { status: 404 });

export async function DELETE(req: NextRequest, { params }: Params) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  try {
    const videos = await deleteVideo(id);
    return videos ? NextResponse.json({ videos }) : notFound();
  } catch (err) {
    return videoErrorResponse(err);
  }
}

/** Body: { "move": "up" | "down" } — reorders within the video's category. */
export async function PATCH(req: NextRequest, { params }: Params) {
  const denied = requireAdmin(req);
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (body?.move !== "up" && body?.move !== "down") {
    return NextResponse.json({ error: 'Expected { "move": "up" | "down" }.' }, { status: 400 });
  }
  try {
    const videos = await moveVideo(id, body.move);
    return videos ? NextResponse.json({ videos }) : notFound();
  } catch (err) {
    return videoErrorResponse(err);
  }
}
