import { NextResponse } from "next/server";
import { readFileSync, existsSync } from "fs";
import path from "path";

// Serve the avatar image from the uploaded location.
// This API route exists because the image couldn't be copied to /public
// during the build session. Once you manually copy it, you can delete this route
// and use /avatar.png directly.
const AVATAR_PATH = path.resolve(
  "C:/Users/Muhammad/.gemini/antigravity-ide/brain/7adb9f6e-3dd6-41f2-a93c-5e684f00b883/.user_uploaded/media_1791584716998.png"
);

export async function GET() {
  if (!existsSync(AVATAR_PATH)) {
    return new NextResponse("Avatar not found", { status: 404 });
  }

  const buffer = readFileSync(AVATAR_PATH);
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
