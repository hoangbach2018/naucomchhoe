import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "may_tracker_session";

export function isPinEnabled(): boolean {
  return Boolean(process.env.APP_PIN && process.env.APP_PIN.trim().length > 0);
}

function getSigningSecret(): string {
  return (
    process.env.SESSION_SECRET?.trim() ||
    `may-tracker:${process.env.APP_PIN?.trim() ?? ""}`
  );
}

function signToken(issuedAt: string): string {
  const hmac = crypto.createHmac("sha256", getSigningSecret());
  hmac.update(issuedAt);
  return `${issuedAt}.${hmac.digest("hex")}`;
}

export function verifyPin(inputPin: string): boolean {
  const expected = process.env.APP_PIN?.trim() ?? "";
  if (!expected) return true;
  const a = Buffer.from(inputPin.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAuthenticated(): Promise<boolean> {
  if (!isPinEnabled()) return true;
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;
  const issuedAt = token.slice(0, dotIdx);
  const expected = signToken(issuedAt);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionCookieValue(): string {
  return signToken(String(Date.now()));
}

export { COOKIE_NAME };
