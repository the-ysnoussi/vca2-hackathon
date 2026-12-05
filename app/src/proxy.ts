import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Cheap first gate only: no cookie, back to the picker. The real check (signature, expiry, access level)
// is requireAccess() in every area layout, page and server action.
// The cookie name is duplicated from lib/auth (that module is server-only).
const SESSION_COOKIE = "vca_session";

export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/onboarding/:path*", "/app/:path*", "/rh/:path*", "/fournisseur/:path*", "/admin/:path*"],
};
