import type { Metadata } from "next";

import { GENERATOR_PATH } from "@/components/city/city-copy";
import { RouteGeneratorPage } from "@/components/city/route-generator-page";
import { listCityPages } from "@/server/cities/public-city-pages";

// Read at request time (the build has no database); the city list itself is cached for a day.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Générateur de parcours running gratuit : boucle et GPX · Cityfil",
  description:
    "Choisis ta ville et une distance (5, 10 ou 15 km) : une boucle de course à pied par les rues de la ville, avec son GPX pour ta montre. Gratuit, sans compte.",
  alternates: { canonical: GENERATOR_PATH },
};

export default async function RouteGeneratorRoute() {
  const cities = (await listCityPages()).filter((city) => city.indexable);
  return <RouteGeneratorPage cities={cities.map(({ slug, name }) => ({ slug, name }))} />;
}
