import { NextResponse } from "next/server";
import {
  createSessionToken,
  isAuthConfigured,
  isSameOriginRequest,
  isSecureRequest,
  MAX_PASSWORD_LENGTH,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  verifyPassword,
} from "@/lib/auth";
import { extractClientIp, loginRateLimiter } from "@/lib/rate-limit";

const FAILED_ATTEMPT_DELAY_MS = 250;

function jsonNoStore(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      ...extraHeaders,
    },
  });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonNoStore({ error: "Permintaan tidak diizinkan." }, 403);
  }

  if (!isAuthConfigured()) {
    return jsonNoStore(
      {
        error:
          "Kata sandi akses belum dikonfigurasi pada server. Hubungi administrator.",
      },
      503
    );
  }

  const clientIp = extractClientIp(request.headers);
  const currentLimit = loginRateLimiter.check(clientIp);
  if (!currentLimit.allowed) {
    return jsonNoStore(
      {
        error:
          "Terlalu banyak percobaan gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.",
      },
      429,
      { "Retry-After": String(currentLimit.retryAfterSeconds) }
    );
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body?.password === "string") {
      password = body.password;
    }
  } catch {
    return jsonNoStore({ error: "Format permintaan tidak valid." }, 400);
  }

  if (!password || password.length > MAX_PASSWORD_LENGTH) {
    return jsonNoStore({ error: "Masukkan kata sandi terlebih dahulu." }, 400);
  }

  if (!verifyPassword(password)) {
    const afterFailure = loginRateLimiter.recordFailure(clientIp);
    await new Promise((resolve) => setTimeout(resolve, FAILED_ATTEMPT_DELAY_MS));

    if (!afterFailure.allowed) {
      return jsonNoStore(
        {
          error:
            "Terlalu banyak percobaan gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.",
        },
        429,
        { "Retry-After": String(afterFailure.retryAfterSeconds) }
      );
    }

    return jsonNoStore({ error: "Kata sandi salah. Silakan coba lagi." }, 401);
  }

  loginRateLimiter.clear(clientIp);

  const token = createSessionToken();
  if (!token) {
    return jsonNoStore(
      { error: "Gagal membuat sesi akses. Coba beberapa saat lagi." },
      500
    );
  }

  const response = jsonNoStore({ ok: true }, 200);
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return response;
}
