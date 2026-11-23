import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createSessionToken,
  isAuthConfigured,
  isSameOriginRequest,
  isSecureRequest,
  SESSION_TTL_SECONDS,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import { extractClientIp, LoginRateLimiter } from "@/lib/rate-limit";

const TEST_ENV = {
  ACCESS_PASSWORD: "TestPassword123!",
};

describe("Password authentication", () => {
  it("fails closed when ACCESS_PASSWORD is missing or empty", () => {
    assert.equal(isAuthConfigured({}), false);
    assert.equal(isAuthConfigured({ ACCESS_PASSWORD: "" }), false);
    assert.equal(verifyPassword("anything", {}), false);
    assert.equal(verifyPassword("", { ACCESS_PASSWORD: "" }), false);
    assert.equal(createSessionToken(Date.now(), {}), null);
  });

  it("verifies exact password in constant time and rejects wrong or different-case passwords", () => {
    assert.equal(isAuthConfigured(TEST_ENV), true);
    assert.equal(verifyPassword("TestPassword123!", TEST_ENV), true);
    assert.equal(verifyPassword("testpassword123!", TEST_ENV), false);
    assert.equal(verifyPassword("TestPassword123", TEST_ENV), false);
    assert.equal(verifyPassword("wrong", TEST_ENV), false);
    assert.equal(verifyPassword("", TEST_ENV), false);
    assert.equal(verifyPassword("a".repeat(300), TEST_ENV), false);
  });
});

describe("Signed session tokens", () => {
  it("creates and validates a signed session token", () => {
    const now = 1_700_000_000_000;
    const token = createSessionToken(now, TEST_ENV);

    assert.ok(token);
    assert.equal(verifySessionToken(token, now + 1000, TEST_ENV), true);
    assert.equal(
      verifySessionToken(token, now + SESSION_TTL_SECONDS * 1000 - 1, TEST_ENV),
      true
    );
  });

  it("rejects expired, tampered, or malformed tokens", () => {
    const now = 1_700_000_000_000;
    const token = createSessionToken(now, TEST_ENV);
    assert.ok(token);

    // Expired token
    assert.equal(
      verifySessionToken(token, now + SESSION_TTL_SECONDS * 1000 + 1, TEST_ENV),
      false
    );

    // Tampered signature
    const tamperedSig = `${token.slice(0, -1)}${token.endsWith("A") ? "B" : "A"}`;
    assert.equal(verifySessionToken(tamperedSig, now + 1000, TEST_ENV), false);

    // Tampered expiry
    const parts = token.split(".");
    parts[2] = String(Number(parts[2]) + 100_000);
    assert.equal(verifySessionToken(parts.join("."), now + 1000, TEST_ENV), false);

    // Malformed values
    assert.equal(verifySessionToken("", now, TEST_ENV), false);
    assert.equal(verifySessionToken("invalid.token", now, TEST_ENV), false);
    assert.equal(verifySessionToken(undefined, now, TEST_ENV), false);
  });

  it("automatically invalidates existing sessions when ACCESS_PASSWORD rotates", () => {
    const now = 1_700_000_000_000;
    const token = createSessionToken(now, TEST_ENV);
    assert.ok(token);

    const rotatedEnv = { ACCESS_PASSWORD: "NewRotatedPassword456!" };
    assert.equal(verifySessionToken(token, now + 1000, rotatedEnv), false);
  });
});

describe("Login rate limiting", () => {
  it("blocks after maximum failed attempts and resets on success or window expiry", () => {
    const limiter = new LoginRateLimiter(3, 60_000);
    const start = 1_700_000_000_000;

    assert.equal(limiter.check("1.2.3.4", start).allowed, true);
    assert.equal(limiter.recordFailure("1.2.3.4", start).allowed, true);
    assert.equal(limiter.recordFailure("1.2.3.4", start + 1000).allowed, true);

    const third = limiter.recordFailure("1.2.3.4", start + 2000);
    assert.equal(third.allowed, false);
    assert.ok(third.retryAfterSeconds > 0);
    assert.equal(limiter.check("1.2.3.4", start + 3000).allowed, false);

    // Different IP remains unaffected
    assert.equal(limiter.check("5.6.7.8", start + 3000).allowed, true);

    // Window expiry restores access
    assert.equal(limiter.check("1.2.3.4", start + 61_000).allowed, true);

    // Explicit clear restores access immediately
    limiter.recordFailure("9.9.9.9", start);
    limiter.recordFailure("9.9.9.9", start);
    limiter.recordFailure("9.9.9.9", start);
    assert.equal(limiter.check("9.9.9.9", start).allowed, false);
    limiter.clear("9.9.9.9");
    assert.equal(limiter.check("9.9.9.9", start).allowed, true);
  });

  it("extracts client IP safely from proxy headers", () => {
    const h1 = new Headers({ "x-forwarded-for": "203.0.113.10, 10.0.0.1" });
    assert.equal(extractClientIp(h1), "203.0.113.10");

    const h2 = new Headers({ "x-real-ip": "198.51.100.2" });
    assert.equal(extractClientIp(h2), "198.51.100.2");

    assert.equal(extractClientIp(new Headers()), "unknown");
  });
});

describe("Request origin & transport security helpers", () => {
  it("verifies same-origin requests and blocks cross-origin requests", () => {
    const sameOrigin = new Request("https://go.studenthub.my.id/api/auth/login", {
      method: "POST",
      headers: {
        host: "go.studenthub.my.id",
        origin: "https://go.studenthub.my.id",
      },
    });
    assert.equal(isSameOriginRequest(sameOrigin), true);

    const crossOrigin = new Request("https://go.studenthub.my.id/api/auth/login", {
      method: "POST",
      headers: {
        host: "go.studenthub.my.id",
        origin: "https://evil.example",
      },
    });
    assert.equal(isSameOriginRequest(crossOrigin), false);
  });

  it("detects HTTPS via x-forwarded-proto or URL protocol", () => {
    const httpsForwarded = new Request("http://internal/api/auth/login", {
      headers: { "x-forwarded-proto": "https" },
    });
    assert.equal(isSecureRequest(httpsForwarded), true);

    const localHttp = new Request("http://127.0.0.1:3000/api/auth/login");
    assert.equal(isSecureRequest(localHttp), false);
  });
});
