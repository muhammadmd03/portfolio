import { NextResponse, type NextRequest } from "next/server";
import {
  authConfigError,
  checkPassword,
  clearLoginFailures,
  isLoginRateLimited,
  recordLoginFailure,
  setSessionCookie,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const configError = authConfigError();
  if (configError) {
    return NextResponse.json({ error: `Admin login is not configured: ${configError}` }, { status: 500 });
  }

  if (await isLoginRateLimited(req)) {
    return NextResponse.json(
      { error: "Too many failed attempts. Try again in 15 minutes." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  if (!checkPassword(body?.password)) {
    await recordLoginFailure(req);
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }

  await clearLoginFailures(req);
  const res = NextResponse.json({ ok: true });
  setSessionCookie(res);
  return res;
}
