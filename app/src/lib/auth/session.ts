import "server-only";
import { z } from "zod";
import type { Session } from "../types";

export const SESSION_TTL_SECONDS = 8 * 60 * 60;

const DEV_SECRET = "dev-only-secret-change-me-0123456789abcdef";
let warned = false;

const SessionSchema = z.object({
  userId: z.string().min(1),
  access: z.enum(["admin", "supplier", "hr", "employee"]),
  companyId: z.string().nullable(),
  exp: z.number().int(),
});

const EnvSchema = z.object({ SESSION_SECRET: z.string().min(16).optional() });

function getSecret(): string {
  const parsed = EnvSchema.safeParse(process.env);
  const secret = parsed.success ? parsed.data.SESSION_SECRET : undefined;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET is missing or shorter than 16 characters");
  }
  if (!warned) {
    warned = true;
    console.warn("[auth] SESSION_SECRET not set: using the fixed dev secret (dev only).");
  }
  return DEV_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = text.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(text.length / 4) * 4, "=");
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

async function hmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/** `<base64url payload>.<base64url HMAC-SHA256 of the payload>` */
export async function signSession(session: Session): Promise<string> {
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify(session)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(), new TextEncoder().encode(payload));
  return `${payload}.${toBase64Url(new Uint8Array(sig))}`;
}

/** The session when the signature is valid and the expiry is in the future, else null. */
export async function verifySession(token: string): Promise<Session | null> {
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return null;
  const sigBytes = fromBase64Url(sig);
  if (!sigBytes) return null;
  // subtle.verify compares in constant time
  const ok = await crypto.subtle.verify("HMAC", await hmacKey(), sigBytes, new TextEncoder().encode(payload));
  if (!ok) return null;
  const bytes = fromBase64Url(payload);
  if (!bytes) return null;
  try {
    const parsed = SessionSchema.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
    if (!parsed.success || parsed.data.exp <= Date.now()) return null;
    return parsed.data;
  } catch {
    return null;
  }
}
