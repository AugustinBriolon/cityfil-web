import type { Metadata } from "next";

import { PRESS_PATH, PressPage } from "@/components/press/press-page";
import { listCityPages } from "@/server/cities/public-city-pages";

// Read at request time (the build has no database); the city list itself is cached for a day.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Presse : Cityfil en bref, chiffres et visuels · Cityfil",
  description:
    "Cityfil pour la presse : ce que fait l’app, ses chiffres, une citation du fondateur, les visuels et un contact.",
  alternates: { canonical: PRESS_PATH },
};

export default async function PressRoute() {
  const cities = (await listCityPages()).filter((city) => city.indexable);
  return <PressPage cityCount={cities.length} />;
}
