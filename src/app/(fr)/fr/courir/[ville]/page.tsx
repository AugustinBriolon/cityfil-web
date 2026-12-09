import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { cityCopy, cityPath } from "@/components/city/city-copy";
import { CityPage } from "@/components/city/city-page";
import { appUrl } from "@/lib/hosts/host-routing";
import { loadCityPage } from "@/server/cities/public-city-pages";

/** Rendered on first visit, then served from the cache and refreshed daily (ADR 0037). */
export const revalidate = 86400;

export async function generateStaticParams() {
  // None at build time: the build runs without a database (CI), and each city is cached on its first visit.
  return [];
}

export async function generateMetadata({ params }: PageProps<"/fr/courir/[ville]">): Promise<Metadata> {
  const data = await loadCityPage((await params).ville);
  if (!data) return {};
  const copy = cityCopy(data);
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: { canonical: cityPath(data.city.slug) },
    openGraph: { title: copy.title, description: copy.metaDescription, locale: "fr_FR", type: "website" },
    twitter: { title: copy.title, description: copy.metaDescription },
    robots: data.city.indexable ? undefined : { index: false, follow: true },
  };
}

export default async function CityRoute({ params }: PageProps<"/fr/courir/[ville]">) {
  const data = await loadCityPage((await params).ville);
  if (!data) notFound();
  return <CityPage data={data} webAppHref={appUrl("/globe", process.env.APP_HOST)} />;
}
