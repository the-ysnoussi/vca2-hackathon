import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SCOPE } from "@/lib/base";

// Cheap first gate only: no cookie, back to the picker. The real check (signature, expiry, access level)
// is requireAccess() in every area layout, page and server action.
// The cookie name is duplicated from lib/auth (that module is server-only).
const SESSION_COOKIE = `vca_session${SCOPE}`;

export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    const home = request.nextUrl.clone(); // keeps the /mvp prefix when there is one
    home.pathname = "/";
    home.search = "";
    return NextResponse.redirect(home);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/onboarding/:path*", "/app/:path*", "/rh/:path*", "/fournisseur/:path*", "/admin/:path*"],
};
