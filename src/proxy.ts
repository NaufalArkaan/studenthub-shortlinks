import { NextResponse, type NextRequest } from "next/server";
import { resolvePathname } from "@/lib/links";

export function proxy(request: NextRequest) {
  const resolved = resolvePathname(request.nextUrl.pathname);

  if (!resolved) {
    return NextResponse.next();
  }

  // Always use HTTP 302 with no-store so destination URL updates take effect immediately.
  // Query parameters are intentionally ignored to prevent open redirect abuse.
  const response = NextResponse.redirect(resolved.url, { status: 302 });
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon\\.ico|icon\\.svg|robots\\.txt|sitemap\\.xml).*)",
  ],
};
