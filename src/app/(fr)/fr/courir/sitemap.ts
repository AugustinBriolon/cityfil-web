import type { MetadataRoute } from "next";

import { cityPath, departmentPath, RANKINGS_PATH } from "@/components/city/city-copy";
import { routePath } from "@/components/city/route-copy";
import { ROUTE_KILOMETRES } from "@/lib/cities/city-routes";
import { SITE_URL } from "@/lib/site-url";
import { listCityPages } from "@/server/cities/public-city-pages";

// Read at request time (the build has no database); the list itself is cached for a day.
export const dynamic = "force-dynamic";

/** The city pages worth a search result, their suggested loops and their département pages (`/fr/courir/sitemap.xml`); the hub is in the main sitemap. */
export default async function citySitemap(): Promise<MetadataRoute.Sitemap> {
  const cities = (await listCityPages()).filter((city) => city.indexable);
  const departments = new Map(
    cities.flatMap((city) => (city.department ? [[city.department.slug, city.updatedAt] as const] : [])),
  );
  return [
    { url: `${SITE_URL}${RANKINGS_PATH}` },
    ...[...departments.keys()].map((slug) => ({ url: `${SITE_URL}${departmentPath(slug)}` })),
    ...cities.map((city) => ({ url: `${SITE_URL}${cityPath(city.slug)}`, lastModified: city.updatedAt })),
    ...cities.flatMap((city) =>
      ROUTE_KILOMETRES.map((distance) => ({ url: `${SITE_URL}${routePath(city.slug, distance)}` })),
    ),
  ];
}
