import { NextResponse } from "next/server";
import {
  isSameOriginRequest,
  isSecureRequest,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Permintaan tidak diizinkan." },
      {
        status: 403,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  const response = NextResponse.json(
    { ok: true },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );

  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });

  return response;
}
