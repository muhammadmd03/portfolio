import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

export async function GET() {
  const sourcePath = 'C:/Users/Muhammad/.gemini/antigravity-ide/brain/7adb9f6e-3dd6-41f2-a93c-5e684f00b883/.user_uploaded/media_1791585315616.png';
  const publicDir = path.join(process.cwd(), 'public');
  const destPath = path.join(publicDir, 'avatar.png');

  try {
    if (!fs.existsSync(sourcePath)) {
      return NextResponse.json({ error: 'Source not found: ' + sourcePath }, { status: 404 });
    }
    const data = fs.readFileSync(sourcePath);
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }
    fs.writeFileSync(destPath, data);
    return NextResponse.json({ ok: true, copiedBytes: data.length });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
