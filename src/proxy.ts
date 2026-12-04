import { NextResponse, type NextRequest } from "next/server";

import { hostRedirect } from "@/lib/hosts/host-routing";

/** Splits the landing (bare domain) from the web app (`APP_HOST`); inert while `APP_HOST` is unset. */
export function proxy(request: NextRequest) {
  const target = hostRedirect(request.nextUrl, process.env.APP_HOST);
  // Permanent: the split is settled, so browsers cache it and search engines move the pages to the app host.
  return target ? NextResponse.redirect(target, 308) : NextResponse.next();
}

export const config = {
  // Pages only: API routes, Next assets and files with an extension never move.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
