import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE_NAME = "studenthub_access";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
export const MAX_PASSWORD_LENGTH = 256;

const TOKEN_VERSION = "v1";
const CLOCK_SKEW_TOLERANCE_MS = 60_000;

type EnvMap = Record<string, string | undefined>;

export function getConfiguredPassword(env: EnvMap = process.env): string | null {
  const password = env.ACCESS_PASSWORD;
  if (!password || password.length === 0) {
    return null;
  }
  return password;
}

export function isAuthConfigured(env: EnvMap = process.env): boolean {
  return getConfiguredPassword(env) !== null;
}

function sha256Digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function deriveSigningKey(password: string, secret?: string): Buffer {
  return createHash("sha256")
    .update(`studenthub-session-${TOKEN_VERSION}:${secret ?? ""}:${password}`, "utf8")
    .digest();
}

function signPayload(payload: string, key: Buffer): string {
  return createHmac("sha256", key).update(payload, "utf8").digest("base64url");
}

/**
 * Verifies a password using fixed-length SHA-256 digests and constant-time comparison
 * to prevent timing side-channel leaks (including password length leaks).
 * Fails closed whenever ACCESS_PASSWORD is not configured.
 */
export function verifyPassword(
  candidate: string,
  env: EnvMap = process.env
): boolean {
  const configured = getConfiguredPassword(env);
  if (!configured || !candidate || candidate.length > MAX_PASSWORD_LENGTH) {
    return false;
  }

  const candidateDigest = sha256Digest(candidate);
  const configuredDigest = sha256Digest(configured);
  return timingSafeEqual(candidateDigest, configuredDigest);
}

/**
 * Creates a stateless HMAC-SHA256 signed session token.
 * Because the signing key incorporates ACCESS_PASSWORD, rotating ACCESS_PASSWORD
 * automatically invalidates all previously issued sessions.
 */
export function createSessionToken(
  nowMs: number = Date.now(),
  env: EnvMap = process.env
): string | null {
  const configured = getConfiguredPassword(env);
  if (!configured) {
    return null;
  }

  const issuedAt = Math.floor(nowMs);
  const expiresAt = issuedAt + SESSION_TTL_SECONDS * 1000;
  const nonce = randomBytes(16).toString("hex");
  const payload = `${TOKEN_VERSION}.${issuedAt}.${expiresAt}.${nonce}`;
  const key = deriveSigningKey(configured, env.AUTH_SECRET);
  const signature = signPayload(payload, key);

  return `${payload}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  nowMs: number = Date.now(),
  env: EnvMap = process.env
): boolean {
  const configured = getConfiguredPassword(env);
  if (!configured || !token) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 5) {
    return false;
  }

  const [version, issuedAtRaw, expiresAtRaw, nonce, signature] = parts;
  if (
    version !== TOKEN_VERSION ||
    !/^\d+$/.test(issuedAtRaw) ||
    !/^\d+$/.test(expiresAtRaw) ||
    !/^[a-f0-9]{32}$/.test(nonce) ||
    !signature
  ) {
    return false;
  }

  const issuedAt = Number(issuedAtRaw);
  const expiresAt = Number(expiresAtRaw);
  if (!Number.isSafeInteger(issuedAt) || !Number.isSafeInteger(expiresAt)) {
    return false;
  }

  if (issuedAt > nowMs + CLOCK_SKEW_TOLERANCE_MS || expiresAt <= nowMs) {
    return false;
  }

  const payload = `${version}.${issuedAtRaw}.${expiresAtRaw}.${nonce}`;
  const key = deriveSigningKey(configured, env.AUTH_SECRET);
  const expectedSignature = signPayload(payload, key);

  const actualBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(actualBuf, expectedBuf);
}

export function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();

  if (forwardedProto) {
    return forwardedProto === "https";
  }

  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const host = (
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (!host) {
    return false;
  }

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === host;
  } catch {
    return false;
  }
}
