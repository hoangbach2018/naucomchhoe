import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  createSessionCookieValue,
  isAuthenticated,
  isPinEnabled,
  verifyPin,
} from "@/lib/auth";

export async function GET() {
  const pinRequired = isPinEnabled();
  const authenticated = await isAuthenticated();
  return NextResponse.json({ pinRequired, authenticated });
}

export async function POST(req: NextRequest) {
  if (!isPinEnabled()) {
    return NextResponse.json({ ok: true, authenticated: true });
  }

  let body: { pin?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Dữ liệu không hợp lệ." },
      { status: 400 }
    );
  }

  const pin = typeof body.pin === "string" ? body.pin : "";
  if (!verifyPin(pin)) {
    return NextResponse.json(
      { ok: false, message: "Mã PIN không đúng." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true, authenticated: true });
  res.cookies.set(COOKIE_NAME, createSessionCookieValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
