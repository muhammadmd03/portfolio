import { NextResponse } from "next/server";
import { StorageNotConfiguredError, VideoInputError } from "@/lib/videos";

export function videoErrorResponse(err: unknown) {
  if (err instanceof VideoInputError) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
  if (err instanceof StorageNotConfiguredError) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
  console.error("[admin/videos]", err);
  return NextResponse.json({ error: "Could not reach the database. Try again." }, { status: 500 });
}
