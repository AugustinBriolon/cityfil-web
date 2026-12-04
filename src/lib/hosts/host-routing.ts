/** Pages that belong to the signed-in web app; everything else (landing, help, API, links) is the site's. */
const APP_PATHS = ["/login", "/globe", "/plan", "/account", "/settings", "/admin"];
/** Site pages the app host sends back to the site. */
const SITE_PATHS = ["/fr", "/privacy", "/support"];

function startsWithAny(pathname: string, prefixes: readonly string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/** A link into the web app: absolute on the app host once it is configured, relative everywhere else. */
export function appUrl(path: string, appHost: string | undefined): string {
  return appHost?.startsWith("app.") ? `https://${appHost}${path}` : path;
}

/**
 * Where a request must go once the web app lives on its own host (`APP_HOST`, e.g. app.cityfil.run) and the
 * landing on the bare domain. Null keeps the request where it is.
 *
 * Only the two production hosts are ever redirected: previews, localhost and any other alias keep serving every
 * page. The bare domain keeps the API, invites, shares and `.well-known`, which shipped iOS builds depend on.
 */
export function hostRedirect(url: URL, appHost: string | undefined): URL | null {
  if (!appHost?.startsWith("app.")) return null;
  const siteHost = appHost.slice("app.".length);
  const host = url.hostname;
  const { pathname } = url;

  if (host === appHost) {
    if (pathname === "/") return new URL("/globe", url);
    if (startsWithAny(pathname, SITE_PATHS)) return new URL(`${pathname}${url.search}`, `https://${siteHost}`);
    return null;
  }
  if (host === siteHost || host === `www.${siteHost}`) {
    if (startsWithAny(pathname, APP_PATHS)) return new URL(`${pathname}${url.search}`, `https://${appHost}`);
  }
  return null;
}
