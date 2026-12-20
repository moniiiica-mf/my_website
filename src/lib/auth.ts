/**
 * Minimal single-user admin auth: a password from ADMIN_PASSWORD and an
 * HMAC-signed, expiring session cookie. Uses Web Crypto so it runs in the
 * proxy and in route handlers alike.
 */
export const SESSION_COOKIE = "admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

const DEV_PASSWORD = "admin";

export function adminPassword(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (pw) return pw;
  return process.env.NODE_ENV === "production" ? null : DEV_PASSWORD;
}

function secret(): string | null {
  return process.env.ADMIN_SECRET || adminPassword();
}

const enc = new TextEncoder();

async function hmac(data: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(data));
  return Buffer.from(sig).toString("base64url");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function checkPassword(input: string): Promise<boolean> {
  const pw = adminPassword();
  if (!pw) return false;
  // Compare HMACs so the comparison is constant-length.
  return safeEqual(await hmac(input, "pw"), await hmac(pw, "pw"));
}

export async function createSession(): Promise<string> {
  const key = secret();
  if (!key) throw new Error("ADMIN_PASSWORD is not configured.");
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  return `${exp}.${await hmac(String(exp), key)}`;
}

export async function verifySession(token: string | undefined): Promise<boolean> {
  const key = secret();
  if (!token || !key) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(exp, key));
}
